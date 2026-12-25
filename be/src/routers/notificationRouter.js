import { Router } from 'express';
import { verifyToken } from '../middlewares/authMiddleware.js';
import * as notificationController from '../controllers/notificationController.js';

const notificationRouter = Router();

/**
 * @swagger
 * tags:
 *   name: Notifications
 *   description: Thông báo realtime cho user (điểm danh, nhận thưởng, đơn hàng, rút tiền, biến động ví)
 */

notificationRouter.use(verifyToken);

/**
 * @swagger
 * /notifications:
 *   get:
 *     summary: Lấy danh sách thông báo và số lượng chưa đọc của user hiện tại
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, minimum: 1, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, minimum: 1, maximum: 50, default: 20 }
 *     responses:
 *       200:
 *         description: Danh sách thông báo kèm unreadCount
 *       401:
 *         description: Chưa đăng nhập
 */
notificationRouter.get('/', notificationController.listMyNotifications);

/**
 * @swagger
 * /notifications/read-all:
 *   patch:
 *     summary: Đánh dấu đã đọc tất cả thông báo
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Thành công
 */
notificationRouter.patch('/read-all', notificationController.markAllRead);

/**
 * @swagger
 * /notifications/{id}/read:
 *   patch:
 *     summary: Đánh dấu đã đọc một thông báo
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Thành công
 *       404:
 *         description: Không tìm thấy thông báo
 */
notificationRouter.patch('/:id/read', notificationController.markRead);

export default notificationRouter;
