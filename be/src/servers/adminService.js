import mongoose from 'mongoose';
import ApiError from '../exceptions/ApiError.js';
import User from '../models/userModel.js';
import Wallet from '../models/walletModel.js';
import Order from '../models/orderModel.js';
import Withdrawal from '../models/withdrawalModel.js';
import DailyCheckin from '../models/checkinModel.js';
import TaskClaim from '../models/taskClaimModel.js';
import AdminAuditLog from '../models/adminAuditLogModel.js';

export const getAdminOverview = async () => {
  const [
    orderAgg,
    walletAgg,
    pendingWdAgg,
    checkinAgg,
    taskClaimAgg,
    totalUsers,
    totalOrders,
    recentPendingWithdrawals,
  ] = await Promise.all([
    Order.aggregate([
      {
        $match: {
          cashbackStatus: { $in: ['PENDING', 'APPROVED', 'CREDITED'] },
        },
      },
      {
        $group: {
          _id: null,
          grossCommission: { $sum: '$platformCommission' },
          totalUserCashback: { $sum: '$cashbackAmount' },
        },
      },
    ]),
    Wallet.aggregate([
      {
        $group: {
          _id: null,
          totalUserBalance: { $sum: '$availableBalance' },
          totalEarned: { $sum: '$totalEarned' },
          totalWithdrawn: { $sum: '$totalWithdrawn' },
        },
      },
    ]),
    Withdrawal.aggregate([
      {
        $match: { status: { $in: ['PENDING', 'APPROVED'] } },
      },
      {
        $group: {
          _id: null,
          count: { $sum: 1 },
          amount: { $sum: '$amount' },
        },
      },
    ]),
    DailyCheckin.aggregate([
      {
        $group: {
          _id: null,
          totalCheckinBonus: { $sum: '$rewardAmount' },
        },
      },
    ]),
    TaskClaim.aggregate([
      {
        $group: {
          _id: null,
          totalTaskBonus: { $sum: '$rewardAmount' },
        },
      },
    ]),
    User.countDocuments({}),
    Order.countDocuments({}),
    Withdrawal.find({ status: 'PENDING' })
      .populate('userId', 'fullName email phone')
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
  ]);

  const grossCommission = Math.floor(orderAgg[0]?.grossCommission || 0);
  const totalUserCashback = Math.floor(orderAgg[0]?.totalUserCashback || 0);
  const totalCheckinBonus = Math.floor(checkinAgg[0]?.totalCheckinBonus || 0);
  const totalTaskBonus = Math.floor(taskClaimAgg[0]?.totalTaskBonus || 0);
  const netProfit = Math.max(
    0,
    grossCommission - totalUserCashback - totalCheckinBonus - totalTaskBonus
  );

  // Thống kê 7 ngày gần nhất từ Order
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - 6);
  startDate.setHours(0, 0, 0, 0);

  const dailyOrders = await Order.aggregate([
    {
      $match: {
        createdAt: { $gte: startDate },
        cashbackStatus: { $in: ['PENDING', 'APPROVED', 'CREDITED'] },
      },
    },
    {
      $group: {
        _id: {
          $dateToString: {
            format: '%Y-%m-%d',
            date: '$createdAt',
            timezone: '+07:00',
          },
        },
        gross: { $sum: '$platformCommission' },
        userShare: { $sum: '$cashbackAmount' },
      },
    },
  ]);

  const dailyMap = new Map(dailyOrders.map((d) => [d._id, d]));
  const chart7Days = [];
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date(Date.now() + 7 * 3600 * 1000 - i * 86400 * 1000);
    const key = d.toISOString().slice(0, 10);
    const label = `${String(d.getUTCDate()).padStart(2, '0')}/${String(
      d.getUTCMonth() + 1
    ).padStart(2, '0')}`;
    const row = dailyMap.get(key);
    const gross = Math.floor(row?.gross || 0);
    const net = Math.max(0, gross - Math.floor(row?.userShare || 0));
    chart7Days.push({ date: key, label, gross, net });
  }

  return {
    kpis: {
      grossCommission,
      totalUserCashback,
      totalCheckinBonus,
      netProfit,
      totalUserBalance: Math.floor(walletAgg[0]?.totalUserBalance || 0),
      totalWithdrawn: Math.floor(walletAgg[0]?.totalWithdrawn || 0),
      pendingWithdrawalsCount: pendingWdAgg[0]?.count || 0,
      pendingWithdrawalsAmount: Math.floor(pendingWdAgg[0]?.amount || 0),
      totalUsers,
      totalOrders,
    },
    chart7Days,
    recentPendingWithdrawals: recentPendingWithdrawals.map((w) => ({
      id: w._id,
      code: w.code,
      amount: w.amount,
      bankCode: w.bankCode,
      bankName: w.bankName,
      accountNumber: w.accountNumber,
      accountHolder: w.accountHolder,
      status: w.status,
      createdAt: w.createdAt,
      user: w.userId,
    })),
  };
};

export const listAdminOrders = async (query) => {
  const { status, search, page = 1, limit = 20 } = query;
  const filter = {};
  if (status) filter.cashbackStatus = status;
  if (search) {
    const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [
      { externalOrderId: regex },
      { productName: regex },
      { shopName: regex },
    ];
  }

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    Order.find(filter)
      .populate('userId', 'fullName email phone')
      .sort({ orderedAt: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Order.countDocuments(filter),
  ]);

  return {
    items: items.map((o) => ({
      id: o._id,
      platform: o.platform,
      externalOrderId: o.externalOrderId,
      productName: o.productName,
      productImage: o.productImage,
      shopName: o.shopName,
      orderAmount: o.orderAmount,
      commissionAmount: o.platformCommission || 0,
      cashbackAmount: o.cashbackAmount,
      cashbackStatus: o.cashbackStatus,
      orderedAt: o.orderedAt || o.createdAt,
      user: o.userId,
    })),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
};

export const listAdminUsers = async (query) => {
  const { status, search, page = 1, limit = 20 } = query;
  const filter = {};
  if (status) filter.status = status;
  if (search) {
    const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ fullName: regex }, { email: regex }, { phone: regex }];
  }

  const skip = (page - 1) * limit;
  const [users, total] = await Promise.all([
    User.find(filter)
      .select('fullName email phone role status refCode createdAt')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    User.countDocuments(filter),
  ]);

  const userIds = users.map((u) => u._id);
  const wallets = await Wallet.find({ userId: { $in: userIds } }).lean();
  const walletByUserId = new Map(wallets.map((w) => [String(w.userId), w]));

  return {
    items: users.map((u) => {
      const w = walletByUserId.get(String(u._id));
      return {
        id: u._id,
        fullName: u.fullName || 'Chưa đặt tên',
        email: u.email || null,
        phone: u.phone || null,
        role: u.role,
        status: u.status,
        refCode: u.refCode,
        createdAt: u.createdAt,
        wallet: {
          availableBalance: w?.availableBalance ?? 0,
          totalEarned: w?.totalEarned ?? 0,
          totalWithdrawn: w?.totalWithdrawn ?? 0,
        },
      };
    }),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
};

export const updateUserStatusAdmin = async ({
  adminId,
  targetUserId,
  status,
  reason,
  ipAddress,
}) => {
  if (!mongoose.Types.ObjectId.isValid(targetUserId)) {
    throw new ApiError(400, 'ID người dùng không hợp lệ');
  }

  if (String(adminId) === String(targetUserId)) {
    throw new ApiError(400, 'Không thể tự khóa tài khoản Admin đang đăng nhập');
  }

  const user = await User.findByIdAndUpdate(
    targetUserId,
    { $set: { status } },
    { new: true }
  ).select('fullName email phone role status');

  if (!user) {
    throw new ApiError(404, 'Không tìm thấy người dùng');
  }

  await AdminAuditLog.create({
    adminId,
    action: status === 'ACTIVE' ? 'UNBAN_USER' : 'BAN_USER',
    targetType: 'USER',
    targetId: String(user._id),
    metadata: { status, reason: reason || null, email: user.email },
    ipAddress,
  });

  return {
    id: user._id,
    fullName: user.fullName,
    email: user.email,
    status: user.status,
  };
};

export const listAdminAuditLogs = async (query) => {
  const { action, page = 1, limit = 20 } = query;
  const filter = {};
  if (action) filter.action = action;

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    AdminAuditLog.find(filter)
      .populate('adminId', 'fullName email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    AdminAuditLog.countDocuments(filter),
  ]);

  return {
    items: items.map((log) => ({
      id: log._id,
      action: log.action,
      targetType: log.targetType,
      targetId: log.targetId,
      metadata: log.metadata,
      ipAddress: log.ipAddress,
      createdAt: log.createdAt,
      admin: log.adminId,
    })),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
};
