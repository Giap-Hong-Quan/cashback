import { Router } from 'express';
import { requireRole, verifyToken } from '../middlewares/authMiddleware.js';
import { validate } from '../middlewares/validateMiddleware.js';
import {
  adminAdjustBalanceSchema,
  adminRejectWithdrawalSchema,
  listWithdrawalsQuerySchema,
} from '../validators/walletValidator.js';
import {
  adminAuditLogsQuerySchema,
  adminOrdersQuerySchema,
  adminUpdateUserStatusSchema,
  adminUsersQuerySchema,
} from '../validators/adminValidator.js';
import * as walletController from '../controllers/walletController.js';
import * as withdrawalController from '../controllers/withdrawalController.js';
import * as adminController from '../controllers/adminController.js';

const adminRouter = Router();

/**
 * @swagger
 * tags:
 *   name: Admin
 *   description: Quản trị lệnh rút tiền và điều chỉnh số dư ví (yêu cầu quyền ADMIN, ghi audit log)
 */

adminRouter.use(verifyToken, requireRole('ADMIN'));

/**
 * @swagger
 * /admin/overview:
 *   get:
 *     summary: "[Admin] Lấy thống kê tổng quan tài chính, biểu đồ 7 ngày và lệnh rút chờ duyệt"
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Trả về KPIs tài chính, biểu đồ 7 ngày và 5 lệnh rút mới nhất
 */
adminRouter.get('/overview', adminController.getOverview);

/**
 * @swagger
 * /admin/orders:
 *   get:
 *     summary: "[Admin] Lấy danh sách toàn bộ đơn hàng Shopee của hệ thống"
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [PENDING, APPROVED, REJECTED, CLAWBACK] }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *     responses:
 *       200:
 *         description: Danh sách đơn hàng kèm thông tin user
 */
adminRouter.get(
  '/orders',
  validate(adminOrdersQuerySchema, 'query'),
  adminController.listOrders
);

/**
 * @swagger
 * /admin/users:
 *   get:
 *     summary: "[Admin] Lấy danh sách người dùng kèm số dư ví"
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [ACTIVE, BANNED, SUSPENDED] }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *     responses:
 *       200:
 *         description: Danh sách user và thông tin ví
 */
adminRouter.get(
  '/users',
  validate(adminUsersQuerySchema, 'query'),
  adminController.listUsers
);

/**
 * @swagger
 * /admin/users/{id}/status:
 *   patch:
 *     summary: "[Admin] Khóa hoặc mở khóa tài khoản người dùng (ghi Audit Log)"
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status: { type: string, enum: [ACTIVE, BANNED, SUSPENDED] }
 *               reason: { type: string }
 *     responses:
 *       200:
 *         description: Cập nhật trạng thái thành công
 */
adminRouter.patch(
  '/users/:id/status',
  validate(adminUpdateUserStatusSchema),
  adminController.updateUserStatus
);

/**
 * @swagger
 * /admin/audit-logs:
 *   get:
 *     summary: "[Admin] Lấy nhật ký kiểm toán thao tác của Admin"
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: action
 *         schema: { type: string }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *     responses:
 *       200:
 *         description: Danh sách nhật ký kiểm toán
 */
adminRouter.get(
  '/audit-logs',
  validate(adminAuditLogsQuerySchema, 'query'),
  adminController.listAuditLogs
);

/**
 * @swagger
 * /admin/withdrawals:
 *   get:
 *     summary: "[Admin] Lấy danh sách lệnh rút tiền của toàn hệ thống"
 *     tags: [Admin]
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
 *         description: Danh sách lệnh rút tiền kèm thông tin user
 *       401:
 *         description: Chưa đăng nhập
 *       403:
 *         description: Không có quyền ADMIN
 */
adminRouter.get(
  '/withdrawals',
  validate(listWithdrawalsQuerySchema, 'query'),
  withdrawalController.adminListWithdrawals
);

/**
 * @swagger
 * /admin/withdrawals/{id}/approve:
 *   post:
 *     summary: "[Admin] Duyệt lệnh rút tiền (PENDING -> APPROVED)"
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Duyệt lệnh thành công
 *       400:
 *         description: Lệnh không tồn tại hoặc không ở trạng thái PENDING
 *       403:
 *         description: Không có quyền ADMIN
 */
adminRouter.post('/withdrawals/:id/approve', withdrawalController.adminApproveWithdrawal);

/**
 * @swagger
 * /admin/withdrawals/{id}/mark-paid:
 *   post:
 *     summary: "[Admin] Xác nhận đã chuyển khoản thủ công thành công (PENDING/APPROVED -> PAID)"
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Đã chuyển trạng thái PAID và cộng totalWithdrawn cho ví user
 *       400:
 *         description: Lệnh không hợp lệ hoặc đã xử lý trước đó
 *       403:
 *         description: Không có quyền ADMIN
 */
adminRouter.post('/withdrawals/:id/mark-paid', withdrawalController.adminMarkPaidWithdrawal);

/**
 * @swagger
 * /admin/withdrawals/{id}/reject:
 *   post:
 *     summary: "[Admin] Từ chối lệnh rút tiền và hoàn lại số dư về ví user"
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [reason]
 *             properties:
 *               reason: { type: string, example: "Sai tên chủ tài khoản ngân hàng" }
 *     responses:
 *       200:
 *         description: Đã từ chối và hoàn tiền về ví user (WITHDRAWAL_REFUND)
 *       400:
 *         description: Lệnh không hợp lệ hoặc thiếu lý do
 *       403:
 *         description: Không có quyền ADMIN
 */
adminRouter.post(
  '/withdrawals/:id/reject',
  validate(adminRejectWithdrawalSchema),
  withdrawalController.adminRejectWithdrawal
);

/**
 * @swagger
 * /admin/users/{id}/adjust-balance:
 *   post:
 *     summary: "[Admin] Cộng hoặc trừ số dư ví thủ công cho user (ghi Ledger + Audit Log)"
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *         description: ID của user cần điều chỉnh số dư
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [amount, reason]
 *             properties:
 *               amount:
 *                 type: integer
 *                 example: 50000
 *                 description: Số tiền cộng (dương) hoặc trừ (âm), đơn vị VNĐ
 *               reason:
 *                 type: string
 *                 example: "Cộng bù hoàn tiền đơn Shopee #261225ABC"
 *     responses:
 *       200:
 *         description: Điều chỉnh số dư thành công
 *       400:
 *         description: Số tiền không hợp lệ hoặc số dư ví không đủ để trừ
 *       403:
 *         description: Không có quyền ADMIN
 *       404:
 *         description: Không tìm thấy user
 */
adminRouter.post(
  '/users/:id/adjust-balance',
  validate(adminAdjustBalanceSchema),
  walletController.adminAdjustBalance
);

export default adminRouter;
