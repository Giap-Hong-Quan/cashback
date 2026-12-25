import crypto from 'crypto';
import mongoose from 'mongoose';
import ApiError from '../exceptions/ApiError.js';
import { BANK_BY_CODE, VIETNAM_BANKS } from '../constants/banks.js';
import BankAccount from '../models/bankAccountModel.js';
import Withdrawal from '../models/withdrawalModel.js';
import Wallet from '../models/walletModel.js';
import AdminAuditLog from '../models/adminAuditLogModel.js';
import {
  creditWallet,
  debitWallet,
  runInOptionalTransaction,
} from './walletService.js';
import { createNotification } from './notificationService.js';

const generateWithdrawalCode = () =>
  `WD${Date.now().toString().slice(-6)}${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

const formatWithdrawal = (w) => ({
  id: w._id,
  code: w.code,
  userId: w.userId,
  amount: w.amount,
  fee: w.fee,
  netAmount: w.netAmount,
  bankCode: w.bankCode,
  bankName: w.bankName,
  accountNumber: w.accountNumber,
  accountHolder: w.accountHolder,
  status: w.status,
  rejectReason: w.rejectReason,
  processedAt: w.processedAt,
  paidAt: w.paidAt,
  createdAt: w.createdAt,
});

export const listSupportedBanks = () => VIETNAM_BANKS;

export const listUserBankAccounts = async (userId) => {
  const accounts = await BankAccount.find({ userId })
    .sort({ isDefault: -1, createdAt: -1 })
    .lean();

  return accounts.map((a) => ({
    id: a._id,
    bankCode: a.bankCode,
    bankName: a.bankName,
    accountNumber: a.accountNumber,
    accountHolder: a.accountHolder,
    isDefault: a.isDefault,
    createdAt: a.createdAt,
  }));
};

export const createUserBankAccount = async (userId, payload) => {
  const bank = BANK_BY_CODE.get(payload.bankCode);
  if (!bank) {
    throw new ApiError(400, 'Mã ngân hàng không được hỗ trợ');
  }

  const existing = await BankAccount.findOne({
    userId,
    bankCode: payload.bankCode,
    accountNumber: payload.accountNumber,
  });

  if (existing) {
    existing.accountHolder = payload.accountHolder;
    if (payload.isDefault) {
      await BankAccount.updateMany({ userId }, { $set: { isDefault: false } });
      existing.isDefault = true;
    }
    await existing.save();
    return {
      id: existing._id,
      bankCode: existing.bankCode,
      bankName: existing.bankName,
      accountNumber: existing.accountNumber,
      accountHolder: existing.accountHolder,
      isDefault: existing.isDefault,
      createdAt: existing.createdAt,
    };
  }

  const count = await BankAccount.countDocuments({ userId });
  const shouldBeDefault = Boolean(payload.isDefault) || count === 0;
  if (shouldBeDefault) {
    await BankAccount.updateMany({ userId }, { $set: { isDefault: false } });
  }

  const created = await BankAccount.create({
    userId,
    bankCode: bank.code,
    bankName: bank.name,
    accountNumber: payload.accountNumber,
    accountHolder: payload.accountHolder,
    isDefault: shouldBeDefault,
  });

  return {
    id: created._id,
    bankCode: created.bankCode,
    bankName: created.bankName,
    accountNumber: created.accountNumber,
    accountHolder: created.accountHolder,
    isDefault: created.isDefault,
    createdAt: created.createdAt,
  };
};

export const deleteUserBankAccount = async (userId, bankAccountId) => {
  if (!mongoose.Types.ObjectId.isValid(bankAccountId)) {
    throw new ApiError(400, 'ID tài khoản ngân hàng không hợp lệ');
  }

  const deleted = await BankAccount.findOneAndDelete({
    _id: bankAccountId,
    userId,
  });

  if (!deleted) {
    throw new ApiError(404, 'Không tìm thấy tài khoản ngân hàng');
  }

  return { id: deleted._id };
};

/**
 * Tạo yêu cầu rút tiền:
 * - Bắt buộc hỗ trợ header Idempotency-Key chống gửi trùng.
 * - Trừ ngay availableBalance + ghi WITHDRAWAL_HOLD trong transaction.
 */
export const createWithdrawalRequest = async (userId, payload, idempotencyKey) => {
  const cleanIdemKey = String(idempotencyKey || '').trim();
  if (!cleanIdemKey) {
    throw new ApiError(400, 'Thiếu header Idempotency-Key để chống tạo lệnh rút trùng');
  }

  // Nếu đã từng tạo lệnh rút với cùng Idempotency-Key -> trả lại đúng lệnh cũ
  const existed = await Withdrawal.findOne({
    userId,
    idempotencyKey: cleanIdemKey,
  }).lean();

  if (existed) {
    return { withdrawal: formatWithdrawal(existed), idempotentReplay: true };
  }

  const bank = BANK_BY_CODE.get(payload.bankCode);
  if (!bank) {
    throw new ApiError(400, 'Mã ngân hàng không được hỗ trợ');
  }

  const withdrawal = await runInOptionalTransaction(async (session) => {
    const code = generateWithdrawalCode();

    const [created] = await Withdrawal.create(
      [
        {
          userId,
          code,
          amount: payload.amount,
          fee: 0,
          netAmount: payload.amount,
          bankCode: bank.code,
          bankName: bank.name,
          accountNumber: payload.accountNumber,
          accountHolder: payload.accountHolder,
          status: 'PENDING',
          idempotencyKey: cleanIdemKey,
        },
      ],
      session ? { session } : undefined
    );

    await debitWallet({
      userId,
      amount: payload.amount,
      type: 'WITHDRAWAL_HOLD',
      referenceType: 'WITHDRAWAL',
      referenceId: String(created._id),
      description: `Tạm giữ rút tiền lệnh #${code} (${bank.code} - ${payload.accountNumber})`,
      session,
    });

    return created;
  });

  if (payload.saveBankAccount) {
    await createUserBankAccount(userId, {
      bankCode: payload.bankCode,
      accountNumber: payload.accountNumber,
      accountHolder: payload.accountHolder,
    }).catch(() => {});
  }

  await createNotification({
    userId,
    type: 'WITHDRAWAL',
    title: `Đã tạo lệnh rút tiền #${withdrawal.code}`,
    message: `Yêu cầu rút ${withdrawal.amount.toLocaleString('vi-VN')}đ về ${withdrawal.bankCode} (${withdrawal.accountNumber}) đang chờ duyệt.`,
    link: '/wallet',
  });

  return { withdrawal: formatWithdrawal(withdrawal), idempotentReplay: false };
};

export const listUserWithdrawals = async (userId, query) => {
  const { status, page = 1, limit = 20 } = query;
  const filter = { userId: new mongoose.Types.ObjectId(userId) };
  if (status) filter.status = status;

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    Withdrawal.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Withdrawal.countDocuments(filter),
  ]);

  return {
    items: items.map(formatWithdrawal),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
};

/**
 * User tự hủy lệnh rút tiền khi còn PENDING -> hoàn tiền ngay vào ví (WITHDRAWAL_REFUND).
 */
export const cancelUserWithdrawal = async (userId, withdrawalId) => {
  if (!mongoose.Types.ObjectId.isValid(withdrawalId)) {
    throw new ApiError(400, 'ID lệnh rút tiền không hợp lệ');
  }

  const formatted = await runInOptionalTransaction(async (session) => {
    const updated = await Withdrawal.findOneAndUpdate(
      { _id: withdrawalId, userId, status: 'PENDING' },
      { $set: { status: 'CANCELLED', processedAt: new Date() } },
      { new: true, ...(session ? { session } : {}) }
    );

    if (!updated) {
      throw new ApiError(
        400,
        'Không tìm thấy lệnh rút hoặc lệnh không còn ở trạng thái Chờ duyệt để hủy'
      );
    }

    await creditWallet({
      userId,
      amount: updated.amount,
      type: 'WITHDRAWAL_REFUND',
      referenceType: 'WITHDRAWAL',
      referenceId: String(updated._id),
      description: `Hoàn tiền do tự hủy lệnh rút #${updated.code}`,
      incrementTotalEarned: false,
      session,
    });

    return formatWithdrawal(updated);
  });

  await createNotification({
    userId,
    type: 'WITHDRAWAL',
    title: `Đã hủy lệnh rút #${formatted.code}`,
    message: `Số tiền ${formatted.amount.toLocaleString('vi-VN')}đ đã được hoàn lại vào Số dư khả dụng.`,
    link: '/wallet',
  });

  return formatted;
};

// ======================== ADMIN ACTIONS ========================

export const listAdminWithdrawals = async (query) => {
  const { status, page = 1, limit = 20 } = query;
  const filter = {};
  if (status) filter.status = status;

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    Withdrawal.find(filter)
      .populate('userId', 'fullName email phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Withdrawal.countDocuments(filter),
  ]);

  return {
    items: items.map((w) => ({
      ...formatWithdrawal(w),
      user: w.userId,
    })),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
};

export const approveWithdrawalAdmin = async (adminId, withdrawalId, ipAddress) => {
  if (!mongoose.Types.ObjectId.isValid(withdrawalId)) {
    throw new ApiError(400, 'ID lệnh rút tiền không hợp lệ');
  }

  const updated = await Withdrawal.findOneAndUpdate(
    { _id: withdrawalId, status: 'PENDING' },
    { $set: { status: 'APPROVED', processedBy: adminId, processedAt: new Date() } },
    { new: true }
  );

  if (!updated) {
    throw new ApiError(400, 'Lệnh rút không tồn tại hoặc không ở trạng thái PENDING');
  }

  await AdminAuditLog.create({
    adminId,
    action: 'APPROVE_WITHDRAWAL',
    targetType: 'WITHDRAWAL',
    targetId: String(updated._id),
    metadata: { code: updated.code, amount: updated.amount },
    ipAddress,
  });

  await createNotification({
    userId: updated.userId,
    type: 'WITHDRAWAL',
    title: `Lệnh rút #${updated.code} đã được duyệt`,
    message: `Yêu cầu rút ${updated.amount.toLocaleString('vi-VN')}đ đã được duyệt và đang chờ chuyển khoản.`,
    link: '/wallet',
  });

  return formatWithdrawal(updated);
};

export const markPaidWithdrawalAdmin = async (adminId, withdrawalId, ipAddress) => {
  if (!mongoose.Types.ObjectId.isValid(withdrawalId)) {
    throw new ApiError(400, 'ID lệnh rút tiền không hợp lệ');
  }

  const formatted = await runInOptionalTransaction(async (session) => {
    const updated = await Withdrawal.findOneAndUpdate(
      { _id: withdrawalId, status: { $in: ['PENDING', 'APPROVED'] } },
      {
        $set: {
          status: 'PAID',
          processedBy: adminId,
          processedAt: new Date(),
          paidAt: new Date(),
        },
      },
      { new: true, ...(session ? { session } : {}) }
    );

    if (!updated) {
      throw new ApiError(400, 'Lệnh rút không tồn tại hoặc đã được xử lý trước đó');
    }

    await Wallet.findOneAndUpdate(
      { userId: updated.userId },
      { $inc: { totalWithdrawn: updated.amount } },
      { upsert: true, ...(session ? { session } : {}) }
    );

    await AdminAuditLog.create(
      [
        {
          adminId,
          action: 'MARK_PAID_WITHDRAWAL',
          targetType: 'WITHDRAWAL',
          targetId: String(updated._id),
          metadata: { code: updated.code, amount: updated.amount },
          ipAddress,
        },
      ],
      session ? { session } : undefined
    );

    return formatWithdrawal(updated);
  });

  await createNotification({
    userId: formatted.userId,
    type: 'WITHDRAWAL',
    title: `Đã giải ngân lệnh rút #${formatted.code}!`,
    message: `Số tiền ${formatted.amount.toLocaleString('vi-VN')}đ đã được chuyển về ${formatted.bankCode} (${formatted.accountNumber}).`,
    link: '/wallet',
  });

  return formatted;
};

export const rejectWithdrawalAdmin = async (adminId, withdrawalId, reason, ipAddress) => {
  if (!mongoose.Types.ObjectId.isValid(withdrawalId)) {
    throw new ApiError(400, 'ID lệnh rút tiền không hợp lệ');
  }

  const formatted = await runInOptionalTransaction(async (session) => {
    const updated = await Withdrawal.findOneAndUpdate(
      { _id: withdrawalId, status: { $in: ['PENDING', 'APPROVED'] } },
      {
        $set: {
          status: 'REJECTED',
          rejectReason: reason,
          processedBy: adminId,
          processedAt: new Date(),
        },
      },
      { new: true, ...(session ? { session } : {}) }
    );

    if (!updated) {
      throw new ApiError(400, 'Lệnh rút không tồn tại hoặc đã được xử lý trước đó');
    }

    await creditWallet({
      userId: updated.userId,
      amount: updated.amount,
      type: 'WITHDRAWAL_REFUND',
      referenceType: 'WITHDRAWAL',
      referenceId: String(updated._id),
      description: `Hoàn tiền lệnh rút #${updated.code} bị từ chối: ${reason}`,
      incrementTotalEarned: false,
      session,
    });

    await AdminAuditLog.create(
      [
        {
          adminId,
          action: 'REJECT_WITHDRAWAL',
          targetType: 'WITHDRAWAL',
          targetId: String(updated._id),
          metadata: { code: updated.code, amount: updated.amount, reason },
          ipAddress,
        },
      ],
      session ? { session } : undefined
    );

    return formatWithdrawal(updated);
  });

  await createNotification({
    userId: formatted.userId,
    type: 'WITHDRAWAL',
    title: `Lệnh rút #${formatted.code} bị từ chối`,
    message: `Lý do: ${reason}. Số tiền ${formatted.amount.toLocaleString('vi-VN')}đ đã được hoàn lại vào ví của bạn.`,
    link: '/wallet',
  });

  return formatted;
};
