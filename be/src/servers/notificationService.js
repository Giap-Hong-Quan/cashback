import mongoose from 'mongoose';
import ApiError from '../exceptions/ApiError.js';
import Notification from '../models/notificationModel.js';

/**
 * Helper tạo thông báo an toàn (không throw lỗi làm gián đoạn luồng tài chính chính).
 */
export const createNotification = async ({
  userId,
  type = 'SYSTEM',
  title,
  message,
  link = null,
}) => {
  try {
    if (!userId || !title || !message) return null;
    return await Notification.create({
      userId,
      type,
      title,
      message,
      link,
    });
  } catch (err) {
    console.error('[Notification] Failed to create notification:', err?.message);
    return null;
  }
};

export const listUserNotifications = async (userId, { page = 1, limit = 20 } = {}) => {
  const userObjectId = new mongoose.Types.ObjectId(userId);
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(50, Math.max(1, Number(limit) || 20));
  const skip = (safePage - 1) * safeLimit;

  const [items, total, unreadCount] = await Promise.all([
    Notification.find({ userId: userObjectId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(safeLimit)
      .lean(),
    Notification.countDocuments({ userId: userObjectId }),
    Notification.countDocuments({ userId: userObjectId, isRead: false }),
  ]);

  return {
    items: items.map((n) => ({
      id: n._id,
      type: n.type,
      title: n.title,
      message: n.message,
      link: n.link,
      isRead: n.isRead,
      createdAt: n.createdAt,
    })),
    unreadCount,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.max(1, Math.ceil(total / safeLimit)),
    },
  };
};

export const markNotificationRead = async (userId, notificationId) => {
  if (!mongoose.Types.ObjectId.isValid(notificationId)) {
    throw new ApiError(400, 'ID thông báo không hợp lệ');
  }

  const updated = await Notification.findOneAndUpdate(
    { _id: notificationId, userId },
    { $set: { isRead: true } },
    { new: true }
  );

  if (!updated) {
    throw new ApiError(404, 'Không tìm thấy thông báo');
  }

  return { id: updated._id, isRead: updated.isRead };
};

export const markAllNotificationsRead = async (userId) => {
  const res = await Notification.updateMany(
    { userId, isRead: false },
    { $set: { isRead: true } }
  );

  return { modifiedCount: res.modifiedCount || 0 };
};
