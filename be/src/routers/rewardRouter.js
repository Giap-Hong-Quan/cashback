import { Router } from 'express';
import { verifyToken } from '../middlewares/authMiddleware.js';
import * as rewardController from '../controllers/rewardController.js';

const rewardRouter = Router();

/**
 * @swagger
 * tags:
 *   name: Rewards
 *   description: Nhiệm vụ đơn hàng Shopee nhận thưởng 1 lần cộng thẳng vào ví
 */

rewardRouter.use(verifyToken);

/**
 * @swagger
 * /rewards/tasks:
 *   get:
 *     summary: Lấy danh sách nhiệm vụ đơn hàng, tiến độ đơn đã duyệt thật và trạng thái nhận thưởng
 *     tags: [Rewards]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Trả về 2 nhiệm vụ (FIRST_ORDER +150đ, TWENTY_ORDERS +20.000đ) và tiến độ thật
 *       401:
 *         description: Chưa đăng nhập
 */
rewardRouter.get('/tasks', rewardController.getTasks);

/**
 * @swagger
 * /rewards/tasks/{taskCode}/claim:
 *   post:
 *     summary: Nhận thưởng nhiệm vụ (mỗi tài khoản chỉ nhận tối đa 1 lần duy nhất, cộng thẳng vào ví)
 *     tags: [Rewards]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: taskCode
 *         required: true
 *         schema:
 *           type: string
 *           enum: [FIRST_ORDER, TWENTY_ORDERS]
 *         description: Mã nhiệm vụ
 *     responses:
 *       201:
 *         description: Nhận thưởng thành công và đã cộng tiền vào ví
 *       400:
 *         description: Chưa đủ số đơn hàng được duyệt
 *       401:
 *         description: Chưa đăng nhập
 *       409:
 *         description: Tài khoản đã nhận thưởng nhiệm vụ này trước đó
 */
rewardRouter.post('/tasks/:taskCode/claim', rewardController.claimTask);

export default rewardRouter;
