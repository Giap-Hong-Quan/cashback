import { success } from '../utils/success.js';
import * as notificationService from '../servers/notificationService.js';

export const listMyNotifications = async (req, res) => {
  const data = await notificationService.listUserNotifications(req.user._id, {
    page: req.query.page,
    limit: req.query.limit,
  });
  return success(res, data, 'Lấy danh sách thông báo thành công');
};

export const markRead = async (req, res) => {
  const data = await notificationService.markNotificationRead(
    req.user._id,
    req.params.id
  );
  return success(res, data, 'Đã đánh dấu đã đọc');
};

export const markAllRead = async (req, res) => {
  const data = await notificationService.markAllNotificationsRead(req.user._id);
  return success(res, data, 'Đã đánh dấu đọc tất cả thông báo');
};
