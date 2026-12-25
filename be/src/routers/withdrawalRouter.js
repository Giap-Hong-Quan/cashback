import { Router } from 'express';
import { verifyToken } from '../middlewares/authMiddleware.js';
import { validate } from '../middlewares/validateMiddleware.js';
import {
  createWithdrawalSchema,
  listWithdrawalsQuerySchema,
} from '../validators/walletValidator.js';
import * as withdrawalController from '../controllers/withdrawalController.js';

const withdrawalRouter = Router();

/**
 * @swagger
 * tags:
 *   name: Withdrawals
 *   description: Tạo, tra cứu và hủy yêu cầu rút tiền về ngân hàng
 */

withdrawalRouter.use(verifyToken);

/**
 * @swagger
 * /withdrawals:
 *   post:
 *     summary: Tạo yêu cầu rút tiền về tài khoản ngân hàng (trừ ngay số dư khả dụng và tạm giữ)
 *     tags: [Withdrawals]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: header
 *         name: Idempotency-Key
 *         required: true
 *         schema: { type: string, example: "wd-20261225-001" }
 *         description: Khóa duy nhất chống gửi trùng lệnh rút tiền
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [amount, bankCode, accountNumber, accountHolder]
 *             properties:
 *               amount:
 *                 type: integer
 *                 minimum: 20000
 *                 example: 50000
 *                 description: Số tiền rút (VNĐ, tối thiểu 20.000đ, bội số 1.000đ)
 *               bankCode: { type: string, example: "MB" }
 *               accountNumber: { type: string, example: "0987654321" }
 *               accountHolder: { type: string, example: "NGUYEN VAN A" }
 *               saveBankAccount:
 *                 type: boolean
 *                 default: false
 *                 description: Tự động lưu tài khoản ngân hàng để dùng cho lần sau
 *     responses:
 *       201:
 *         description: Tạo lệnh rút tiền thành công
 *       200:
 *         description: Trả về lệnh rút đã tồn tại nếu trùng Idempotency-Key
 *       400:
 *         description: Số dư không đủ hoặc thiếu Idempotency-Key / dữ liệu không hợp lệ
 *       401:
 *         description: Chưa đăng nhập
 */
withdrawalRouter.post(
  '/',
  validate(createWithdrawalSchema),
  withdrawalController.createWithdrawal
);

/**
 * @swagger
 * /withdrawals:
 *   get:
 *     summary: Lấy lịch sử yêu cầu rút tiền của user hiện tại
 *     tags: [Withdrawals]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [PENDING, APPROVED, PAID, REJECTED, CANCELLED]
 *       - in: query
 *         name: page
 *         schema: { type: integer, minimum: 1, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, minimum: 1, maximum: 50, default: 20 }
 *     responses:
 *       200:
 *         description: Danh sách lệnh rút tiền kèm phân trang
 *       401:
 *         description: Chưa đăng nhập
 */
withdrawalRouter.get(
  '/',
  validate(listWithdrawalsQuerySchema, 'query'),
  withdrawalController.listMyWithdrawals
);

/**
 * @swagger
 * /withdrawals/{id}:
 *   delete:
 *     summary: User tự hủy yêu cầu rút tiền khi còn PENDING (hoàn tiền ngay về ví)
 *     tags: [Withdrawals]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *         description: ID lệnh rút tiền
 *     responses:
 *       200:
 *         description: Hủy lệnh rút và hoàn số dư về ví thành công
 *       400:
 *         description: Lệnh rút không tồn tại hoặc không còn ở trạng thái PENDING
 *       401:
 *         description: Chưa đăng nhập
 */
withdrawalRouter.delete('/:id', withdrawalController.cancelMyWithdrawal);

export default withdrawalRouter;
