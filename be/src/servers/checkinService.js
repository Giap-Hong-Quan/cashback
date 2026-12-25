import mongoose from 'mongoose';
import ApiError from '../exceptions/ApiError.js';
import DailyCheckin from '../models/checkinModel.js';
import {
  creditWallet,
  getOrCreateWallet,
  runInOptionalTransaction,
} from './walletService.js';
import { createNotification } from './notificationService.js';

export const CHECKIN_REWARDS = [
  { day: 1, reward: 50, isSpecial: false },
  { day: 2, reward: 50, isSpecial: false },
  { day: 3, reward: 50, isSpecial: false },
  { day: 4, reward: 50, isSpecial: false },
  { day: 5, reward: 50, isSpecial: false },
  { day: 6, reward: 50, isSpecial: false },
  { day: 7, reward: 300, isSpecial: true },
];

/**
 * Lấy chuỗi ngày YYYY-MM-DD theo múi giờ Việt Nam (UTC+7),
 * độc lập hoàn toàn với timezone của máy chủ.
 */
export const getVietnamDateKey = (offsetDays = 0) => {
  const VN_OFFSET_MS = 7 * 60 * 60 * 1000;
  const targetMs = Date.now() + VN_OFFSET_MS + offsetDays * 24 * 60 * 60 * 1000;
  const d = new Date(targetMs);
  const year = d.getUTCFullYear();
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const computeStreakState = (latestRecord, todayKey) => {
  if (!latestRecord) {
    return {
      checkedInToday: false,
      completedDays: 0,
      nextStreakDay: 1,
    };
  }

  if (latestRecord.checkinDate === todayKey) {
    return {
      checkedInToday: true,
      completedDays: latestRecord.streakDay,
      nextStreakDay: latestRecord.streakDay,
    };
  }

  // Đã điểm danh đủ 7 ô ở chu kỳ trước -> ngày tiếp theo quay lại Ô 1 cho vòng mới
  if (latestRecord.streakDay >= 7) {
    return {
      checkedInToday: false,
      completedDays: 0,
      nextStreakDay: 1,
    };
  }

  // Không reset khi bỏ lỡ ngày: luôn tiếp tục mở đúng ô kế tiếp (1 -> 2 -> ... -> 7)
  return {
    checkedInToday: false,
    completedDays: latestRecord.streakDay,
    nextStreakDay: latestRecord.streakDay + 1,
  };
};

export const getCheckinStatus = async (userId) => {
  const userObjectId = new mongoose.Types.ObjectId(userId);
  const todayKey = getVietnamDateKey(0);

  const [historyDocs, wallet] = await Promise.all([
    DailyCheckin.find({ userId: userObjectId })
      .sort({ checkinDate: -1 })
      .limit(14)
      .lean(),
    getOrCreateWallet(userObjectId),
  ]);

  const latestRecord = historyDocs[0] || null;
  const { checkedInToday, completedDays, nextStreakDay } = computeStreakState(
    latestRecord,
    todayKey
  );

  const todayReward =
    CHECKIN_REWARDS.find((item) => item.day === nextStreakDay)?.reward ?? 50;
  const weeklyEarned = CHECKIN_REWARDS.slice(0, completedDays).reduce(
    (sum, item) => sum + item.reward,
    0
  );
  const daysLeftToJackpot = Math.max(0, 7 - completedDays);

  return {
    todayDate: todayKey,
    checkedInToday,
    completedDays,
    todayDayNumber: nextStreakDay,
    todayReward,
    weeklyEarned,
    daysLeftToJackpot,
    availableBalance: wallet.availableBalance,
    rewards: CHECKIN_REWARDS,
    history: historyDocs.map((row) => ({
      id: row._id,
      checkinDate: row.checkinDate,
      streakDay: row.streakDay,
      rewardAmount: row.rewardAmount,
      createdAt: row.createdAt,
    })),
  };
};

/**
 * Thực hiện điểm danh hôm nay và cộng thưởng trực tiếp vào ví trong cùng DB transaction.
 * Chống điểm danh trùng bằng UNIQUE index (userId, checkinDate).
 */
export const performDailyCheckin = async (userId) => {
  const userObjectId = new mongoose.Types.ObjectId(userId);
  const todayKey = getVietnamDateKey(0);

  const txResult = await runInOptionalTransaction(async (session) => {
    const latestQuery = DailyCheckin.findOne({ userId: userObjectId }).sort({
      checkinDate: -1,
    });
    if (session) latestQuery.session(session);
    const latestRecord = await latestQuery.lean();

    const { checkedInToday, nextStreakDay } = computeStreakState(
      latestRecord,
      todayKey
    );

    if (checkedInToday) {
      throw new ApiError(409, 'Bạn đã điểm danh hôm nay rồi. Hãy quay lại vào ngày mai!');
    }

    const rewardAmount =
      CHECKIN_REWARDS.find((item) => item.day === nextStreakDay)?.reward ?? 50;

    let createdCheckin;
    try {
      const [doc] = await DailyCheckin.create(
        [
          {
            userId: userObjectId,
            checkinDate: todayKey,
            streakDay: nextStreakDay,
            rewardAmount,
          },
        ],
        session ? { session } : undefined
      );
      createdCheckin = doc;
    } catch (err) {
      if (err?.code === 11000) {
        throw new ApiError(409, 'Bạn đã điểm danh hôm nay rồi. Hãy quay lại vào ngày mai!');
      }
      throw err;
    }

    const { wallet, transaction } = await creditWallet({
      userId: userObjectId,
      amount: rewardAmount,
      type: 'CHECKIN_BONUS',
      referenceType: 'CHECKIN',
      referenceId: String(createdCheckin._id),
      description: `Thưởng điểm danh Ngày ${nextStreakDay} (${todayKey})`,
      incrementTotalEarned: true,
      session,
    });

    return {
      checkin: {
        id: createdCheckin._id,
        checkinDate: createdCheckin.checkinDate,
        streakDay: createdCheckin.streakDay,
        rewardAmount: createdCheckin.rewardAmount,
        createdAt: createdCheckin.createdAt,
      },
      availableBalance: wallet.availableBalance,
      transactionId: transaction._id,
    };
  });

  await createNotification({
    userId: userObjectId,
    type: 'CHECKIN',
    title: `Điểm danh Ngày ${txResult.checkin.streakDay} thành công!`,
    message: `Bạn vừa nhận +${txResult.checkin.rewardAmount.toLocaleString('vi-VN')}đ vào Số dư khả dụng.`,
    link: '/wallet',
  });

  const status = await getCheckinStatus(userId);

  return {
    ...txResult,
    status,
  };
};
