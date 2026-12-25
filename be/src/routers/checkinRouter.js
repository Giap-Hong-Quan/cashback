import { Router } from 'express';
import { verifyToken } from '../middlewares/authMiddleware.js';
import * as checkinController from '../controllers/checkinController.js';

const checkinRouter = Router();

/**
 * @swagger
 * tags:
 *   name: Checkins
 *   description: Điểm danh hàng ngày nhận thưởng cộng trực tiếp vào ví
 */

checkinRouter.use(verifyToken);

/**
 * @swagger
 * /checkins/status:
 *   get:
 *     summary: Lấy trạng thái chuỗi điểm danh 7 ngày, số dư ví và lịch sử điểm danh của tài khoản hiện tại
 *     tags: [Checkins]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Trả về thông tin chuỗi điểm danh hôm nay và 14 lượt gần nhất
 *       401:
 *         description: Chưa đăng nhập
 */
checkinRouter.get('/status', checkinController.getStatus);

/**
 * @swagger
 * /checkins:
 *   post:
 *     summary: Thực hiện điểm danh hôm nay (mỗi tài khoản 1 lần/ngày theo giờ VN, tự động cộng tiền vào ví)
 *     tags: [Checkins]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Điểm danh thành công và đã cộng tiền thưởng vào ví
 *       401:
 *         description: Chưa đăng nhập
 *       409:
 *         description: Tài khoản đã điểm danh hôm nay rồi
 */
checkinRouter.post('/', checkinController.checkinToday);

export default checkinRouter;
