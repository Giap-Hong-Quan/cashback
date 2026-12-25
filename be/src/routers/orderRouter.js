import { Router } from 'express';
import { requireRole, verifyToken } from '../middlewares/authMiddleware.js';
import { validate } from '../middlewares/validateMiddleware.js';
import {
  listOrdersQuerySchema,
  syncAddlivetagSchema,
} from '../validators/orderValidator.js';
import * as orderController from '../controllers/orderController.js';

const orderRouter = Router();

/**
 * @swagger
 * tags:
 *   name: Orders
 *   description: Lịch sử giao dịch, đơn hàng hoàn tiền & đồng bộ trạng thái đơn
 */

orderRouter.use(verifyToken);

/**
 * @swagger
 * /orders:
 *   get:
 *     summary: Lấy danh sách lịch sử giao dịch & đơn hàng hoàn tiền của user (gồm 6 tab trạng thái)
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: tab
 *         schema:
 *           type: string
 *           enum: [ALL, WAITING_RECORD, PENDING, APPROVED, REJECTED, CLAWBACK]
 *           default: ALL
 *         description: Lọc theo tab trạng thái (WAITING_RECORD = Chờ sàn ghi nhận)
 *       - in: query
 *         name: platform
 *         schema:
 *           type: string
 *           enum: [shopee]
 *         description: Lọc theo sàn TMĐT
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *         description: Tìm theo tên sản phẩm, mã đơn hoặc tên shop
 *       - in: query
 *         name: page
 *         schema: { type: integer, minimum: 1, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, minimum: 1, maximum: 50, default: 20 }
 *     responses:
 *       200:
 *         description: Trả về danh sách giao dịch, bộ đếm 6 tab (counts) và phân trang
 *       401:
 *         description: Chưa đăng nhập
 */
orderRouter.get('/', validate(listOrdersQuerySchema, 'query'), orderController.listOrders);

/**
 * @swagger
 * /orders/sync-addlivetag:
 *   post:
 *     summary: "[Admin] Đồng bộ danh sách đơn hàng & trạng thái từ báo cáo chuyển đổi về DB"
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               from: { type: string, example: "2026-12-01", description: "Ngày bắt đầu (YYYY-MM-DD)" }
 *               to: { type: string, example: "2026-12-25", description: "Ngày kết thúc (YYYY-MM-DD)" }
 *               accountId: { type: string, description: "ID tài khoản lọc (tùy chọn)" }
 *     responses:
 *       200:
 *         description: Đồng bộ thành công, trả về số đơn fetched / created / updated / skipped
 *       401:
 *         description: Chưa đăng nhập
 *       403:
 *         description: Không có quyền ADMIN
 */
orderRouter.post(
  '/sync-addlivetag',
  requireRole('ADMIN'),
  validate(syncAddlivetagSchema),
  orderController.syncAddlivetagOrders
);

export default orderRouter;
