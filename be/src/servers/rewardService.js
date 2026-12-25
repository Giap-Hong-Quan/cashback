import mongoose from 'mongoose';
import ApiError from '../exceptions/ApiError.js';
import Order from '../models/orderModel.js';
import TaskClaim from '../models/taskClaimModel.js';
import { creditWallet, runInOptionalTransaction } from './walletService.js';
import { createNotification } from './notificationService.js';

export const FIXED_REWARD_TASKS = [
  {
    code: 'FIRST_ORDER',
    badge: 'Khởi động',
    title: 'Hoàn thành đơn hàng đầu tiên',
    description:
      'Có 1 đơn hàng hoàn tiền Shopee được đối soát và duyệt thành công trên hệ thống.',
    targetOrders: 1,
    rewardAmount: 150,
    isFeatured: false,
  },
  {
    code: 'TWENTY_ORDERS',
    badge: 'Mốc thưởng lớn',
    title: 'Hoàn thành 20 đơn hàng hoàn tiền',
    description:
      'Tích lũy đủ 20 đơn hàng hoàn tiền Shopee được duyệt thành công để nhận thưởng lớn cộng thẳng vào ví.',
    targetOrders: 20,
    rewardAmount: 20000,
    isFeatured: true,
  },
];

const TASK_BY_CODE = new Map(FIXED_REWARD_TASKS.map((t) => [t.code, t]));

const countApprovedOrders = async (userObjectId, session = null) => {
  const query = Order.countDocuments({
    userId: userObjectId,
    cashbackStatus: { $in: ['APPROVED', 'CREDITED'] },
  });
  if (session) query.session(session);
  return query;
};

export const getUserTasksOverview = async (userId) => {
  const userObjectId = new mongoose.Types.ObjectId(userId);

  const [approvedOrdersCount, claims] = await Promise.all([
    countApprovedOrders(userObjectId),
    TaskClaim.find({ userId: userObjectId }).lean(),
  ]);

  const claimByCode = new Map(claims.map((c) => [c.taskCode, c]));

  const tasks = FIXED_REWARD_TASKS.map((task) => {
    const claim = claimByCode.get(task.code);
    const currentOrders = Math.min(approvedOrdersCount, task.targetOrders);
    let status = 'IN_PROGRESS';
    if (claim) {
      status = 'CLAIMED';
    } else if (approvedOrdersCount >= task.targetOrders) {
      status = 'CLAIMABLE';
    }

    return {
      code: task.code,
      badge: task.badge,
      title: task.title,
      description: task.description,
      targetOrders: task.targetOrders,
      currentOrders,
      rewardAmount: task.rewardAmount,
      isFeatured: task.isFeatured,
      status,
      claimedAt: claim?.createdAt || null,
    };
  });

  const totalPool = FIXED_REWARD_TASKS.reduce((sum, t) => sum + t.rewardAmount, 0);
  const claimedCount = tasks.filter((t) => t.status === 'CLAIMED').length;
  const claimableCount = tasks.filter((t) => t.status === 'CLAIMABLE').length;

  return {
    approvedOrdersCount,
    totalPool,
    claimedCount,
    claimableCount,
    totalTasks: tasks.length,
    tasks,
  };
};

/**
 * Nhận thưởng nhiệm vụ (mỗi tài khoản chỉ nhận tối đa 1 lần duy nhất cho mỗi taskCode).
 * Bảo vệ bằng UNIQUE index (userId, taskCode) ở tầng MongoDB + DB Transaction.
 */
export const claimUserTask = async (userId, rawTaskCode) => {
  const taskCode = String(rawTaskCode || '').trim().toUpperCase();
  const task = TASK_BY_CODE.get(taskCode);

  if (!task) {
    throw new ApiError(404, 'Nhiệm vụ không tồn tại');
  }

  const userObjectId = new mongoose.Types.ObjectId(userId);

  const result = await runInOptionalTransaction(async (session) => {
    const approvedOrders = await countApprovedOrders(userObjectId, session);
    if (approvedOrders < task.targetOrders) {
      throw new ApiError(
        400,
        `Bạn mới hoàn thành ${approvedOrders}/${task.targetOrders} đơn hàng được duyệt. Hãy mua sắm thêm để nhận thưởng!`
      );
    }

    let createdClaim;
    try {
      const [doc] = await TaskClaim.create(
        [
          {
            userId: userObjectId,
            taskCode: task.code,
            rewardAmount: task.rewardAmount,
            approvedOrdersAtClaim: approvedOrders,
          },
        ],
        session ? { session } : undefined
      );
      createdClaim = doc;
    } catch (err) {
      if (err?.code === 11000) {
        throw new ApiError(409, 'Bạn đã nhận thưởng nhiệm vụ này rồi!');
      }
      throw err;
    }

    const { wallet, transaction } = await creditWallet({
      userId: userObjectId,
      amount: task.rewardAmount,
      type: 'TASK_BONUS',
      referenceType: 'TASK',
      referenceId: String(createdClaim._id),
      description: `Thưởng nhiệm vụ: ${task.title}`,
      incrementTotalEarned: true,
      session,
    });

    return {
      claim: {
        id: createdClaim._id,
        taskCode: createdClaim.taskCode,
        rewardAmount: createdClaim.rewardAmount,
        claimedAt: createdClaim.createdAt,
      },
      availableBalance: wallet.availableBalance,
      transactionId: transaction._id,
    };
  });

  await createNotification({
    userId: userObjectId,
    type: 'REWARD',
    title: `Nhận thưởng nhiệm vụ +${task.rewardAmount.toLocaleString('vi-VN')}đ!`,
    message: `Chúc mừng bạn đã hoàn thành "${task.title}". Tiền đã cộng thẳng vào Số dư khả dụng.`,
    link: '/wallet',
  });

  const overview = await getUserTasksOverview(userId);
  return {
    ...result,
    overview,
  };
};
