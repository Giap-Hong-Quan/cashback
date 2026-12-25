import mongoose from 'mongoose';
import ApiError from '../exceptions/ApiError.js';
import Wallet from '../models/walletModel.js';
import WalletTransaction from '../models/walletTransactionModel.js';
import Order from '../models/orderModel.js';
import Withdrawal from '../models/withdrawalModel.js';
import User from '../models/userModel.js';
import AdminAuditLog from '../models/adminAuditLogModel.js';
import { createNotification } from './notificationService.js';
import {
  MIN_WITHDRAWAL_VND,
  WITHDRAWAL_STEP_VND,
} from '../validators/walletValidator.js';

/**
 * Chạy callback trong MongoDB Transaction nếu cluster hỗ trợ Replica Set (MongoDB Atlas),
 * tự fallback chạy tuần tự an toàn nếu đang chạy local standalone MongoDB.
 */
export const runInOptionalTransaction = async (workFn) => {
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      result = await workFn(session);
    });
    return result;
  } catch (err) {
    const msg = String(err?.message || '');
    if (
      msg.includes('Transaction numbers are only allowed on a replica set member') ||
      msg.includes('replica set')
    ) {
      return workFn(null);
    }
    throw err;
  } finally {
    await session.endSession();
  }
};

export const getOrCreateWallet = async (userId, session = null) => {
  const options = {
    upsert: true,
    new: true,
    setDefaultsOnInsert: true,
    ...(session ? { session } : {}),
  };

  return Wallet.findOneAndUpdate(
    { userId },
    { $setOnInsert: { userId } },
    options
  );
};

export const getWalletSummary = async (userId) => {
  const userObjectId = new mongoose.Types.ObjectId(userId);
  const wallet = await getOrCreateWallet(userObjectId);

  const [pendingOrdersAgg, processingWithdrawalsAgg] = await Promise.all([
    Order.aggregate([
      {
        $match: {
          userId: userObjectId,
          cashbackStatus: { $in: ['PENDING', 'APPROVED'] },
        },
      },
      { $group: { _id: null, total: { $sum: '$cashbackAmount' } } },
    ]),
    Withdrawal.aggregate([
      {
        $match: {
          userId: userObjectId,
          status: { $in: ['PENDING', 'APPROVED'] },
        },
      },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]),
  ]);

  return {
    walletId: wallet._id,
    availableBalance: wallet.availableBalance,
    pendingBalance: Math.floor(pendingOrdersAgg[0]?.total || 0),
    processingWithdrawal: Math.floor(processingWithdrawalsAgg[0]?.total || 0),
    totalEarned: wallet.totalEarned,
    totalWithdrawn: wallet.totalWithdrawn,
    rules: {
      minWithdrawal: MIN_WITHDRAWAL_VND,
      withdrawalStep: WITHDRAWAL_STEP_VND,
      withdrawalFee: 0,
      payoutSchedule: 'Thứ 3 và Thứ 6 hàng tuần',
    },
    updatedAt: wallet.updatedAt,
  };
};

export const listWalletTransactions = async (userId, query) => {
  const { type, from, to, page = 1, limit = 20 } = query;
  const filter = { userId: new mongoose.Types.ObjectId(userId) };

  if (type) filter.type = type;
  if (from || to) {
    filter.createdAt = {};
    if (from) filter.createdAt.$gte = new Date(`${from}T00:00:00.000+07:00`);
    if (to) filter.createdAt.$lte = new Date(`${to}T23:59:59.999+07:00`);
  }

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    WalletTransaction.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    WalletTransaction.countDocuments(filter),
  ]);

  return {
    items: items.map((tx) => ({
      id: tx._id,
      type: tx.type,
      amount: tx.amount,
      balanceBefore: tx.balanceBefore,
      balanceAfter: tx.balanceAfter,
      referenceType: tx.referenceType,
      referenceId: tx.referenceId,
      description: tx.description,
      createdAt: tx.createdAt,
    })),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
};

/**
 * Cộng tiền vào ví (Ledger-First: cập nhật atomic + luôn INSERT vào WalletTransaction).
 */
export const creditWallet = async ({
  userId,
  amount,
  type,
  referenceType = null,
  referenceId = null,
  description,
  incrementTotalEarned = true,
  session = null,
}) => {
  const intAmount = Math.floor(Number(amount));
  if (!Number.isInteger(intAmount) || intAmount <= 0) {
    throw new ApiError(400, 'Số tiền cộng ví phải là số nguyên dương (VNĐ)');
  }

  await getOrCreateWallet(userId, session);

  const incPayload = {
    availableBalance: intAmount,
    ...(incrementTotalEarned ? { totalEarned: intAmount } : {}),
  };

  const updatedWallet = await Wallet.findOneAndUpdate(
    { userId },
    { $inc: incPayload },
    { new: true, ...(session ? { session } : {}) }
  );

  const balanceAfter = updatedWallet.availableBalance;
  const balanceBefore = balanceAfter - intAmount;

  const [tx] = await WalletTransaction.create(
    [
      {
        userId,
        walletId: updatedWallet._id,
        type,
        amount: intAmount,
        balanceBefore,
        balanceAfter,
        referenceType,
        referenceId: referenceId ? String(referenceId) : null,
        description,
      },
    ],
    session ? { session } : undefined
  );

  return { wallet: updatedWallet, transaction: tx };
};

/**
 * Trừ tiền khỏi ví (atomic conditional check `availableBalance >= amount` chống race condition âm ví).
 */
export const debitWallet = async ({
  userId,
  amount,
  type,
  referenceType = null,
  referenceId = null,
  description,
  session = null,
}) => {
  const intAmount = Math.floor(Number(amount));
  if (!Number.isInteger(intAmount) || intAmount <= 0) {
    throw new ApiError(400, 'Số tiền trừ ví phải là số nguyên dương (VNĐ)');
  }

  await getOrCreateWallet(userId, session);

  const updatedWallet = await Wallet.findOneAndUpdate(
    { userId, availableBalance: { $gte: intAmount } },
    { $inc: { availableBalance: -intAmount } },
    { new: true, ...(session ? { session } : {}) }
  );

  if (!updatedWallet) {
    throw new ApiError(400, 'Số dư khả dụng trong ví không đủ');
  }

  const balanceAfter = updatedWallet.availableBalance;
  const balanceBefore = balanceAfter + intAmount;

  const [tx] = await WalletTransaction.create(
    [
      {
        userId,
        walletId: updatedWallet._id,
        type,
        amount: -intAmount,
        balanceBefore,
        balanceAfter,
        referenceType,
        referenceId: referenceId ? String(referenceId) : null,
        description,
      },
    ],
    session ? { session } : undefined
  );

  return { wallet: updatedWallet, transaction: tx };
};

/**
 * [Admin] Điều chỉnh cộng/trừ số dư thủ công (bắt buộc ghi WalletTransaction & AdminAuditLog).
 */
export const adminAdjustUserBalance = async ({
  adminId,
  targetUserId,
  amount,
  reason,
  ipAddress,
}) => {
  if (!mongoose.Types.ObjectId.isValid(targetUserId)) {
    throw new ApiError(400, 'ID người dùng không hợp lệ');
  }

  const user = await User.findById(targetUserId).select('_id email phone fullName').lean();
  if (!user) {
    throw new ApiError(404, 'Không tìm thấy người dùng');
  }

  const adjusted = await runInOptionalTransaction(async (session) => {
    const isCredit = amount > 0;
    const absAmount = Math.abs(amount);
    const refId = `ADJ-${Date.now()}`;

    const result = isCredit
      ? await creditWallet({
          userId: targetUserId,
          amount: absAmount,
          type: 'ADMIN_ADJUSTMENT',
          referenceType: 'ADMIN',
          referenceId: refId,
          description: `Admin cộng số dư: ${reason}`,
          incrementTotalEarned: false,
          session,
        })
      : await debitWallet({
          userId: targetUserId,
          amount: absAmount,
          type: 'ADMIN_ADJUSTMENT',
          referenceType: 'ADMIN',
          referenceId: refId,
          description: `Admin trừ số dư: ${reason}`,
          session,
        });

    await AdminAuditLog.create(
      [
        {
          adminId,
          action: 'ADJUST_WALLET_BALANCE',
          targetType: 'WALLET',
          targetId: String(result.wallet._id),
          metadata: {
            targetUserId: String(targetUserId),
            amount,
            reason,
            balanceBefore: result.transaction.balanceBefore,
            balanceAfter: result.transaction.balanceAfter,
          },
          ipAddress,
        },
      ],
      session ? { session } : undefined
    );

    return {
      availableBalance: result.wallet.availableBalance,
      transaction: {
        id: result.transaction._id,
        type: result.transaction.type,
        amount: result.transaction.amount,
        balanceBefore: result.transaction.balanceBefore,
        balanceAfter: result.transaction.balanceAfter,
        description: result.transaction.description,
        createdAt: result.transaction.createdAt,
      },
    };
  });

  const absText = `${Math.abs(amount).toLocaleString('vi-VN')}đ`;
  await createNotification({
    userId: targetUserId,
    type: 'WALLET',
    title: amount > 0 ? `Ví vừa được cộng +${absText}` : `Ví vừa được điều chỉnh -${absText}`,
    message: `Lý do: ${reason}. Số dư khả dụng hiện tại: ${adjusted.availableBalance.toLocaleString('vi-VN')}đ.`,
    link: '/wallet',
  });

  return adjusted;
};
