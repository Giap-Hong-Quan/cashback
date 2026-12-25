import { Router } from 'express';
import { verifyToken } from '../middlewares/authMiddleware.js';
import { validate } from '../middlewares/validateMiddleware.js';
import { listTransactionsQuerySchema } from '../validators/walletValidator.js';
import * as walletController from '../controllers/walletController.js';

const walletRouter = Router();

/**
 * @swagger
 * tags:
 *   name: Wallet
 *   description: Số dư ví nội bộ và sổ cái lịch sử biến động số dư (Ledger-First)
 */

walletRouter.use(verifyToken);

/**
 * @swagger
 * /wallet:
 *   get:
 *     summary: Lấy tổng quan ví của user hiện tại (số dư khả dụng, chờ duyệt, đang rút, đã tích lũy, đã giải ngân)
 *     tags: [Wallet]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Trả về thông tin ví và quy định rút tiền
 *       401:
 *         description: Chưa đăng nhập
 */
walletRouter.get('/', walletController.getMyWallet);

/**
 * @swagger
 * /wallet/transactions:
 *   get:
 *     summary: Lấy sổ cái lịch sử biến động số dư ví (append-only ledger)
 *     tags: [Wallet]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum:
 *             - CASHBACK_CREDIT
 *             - CASHBACK_CLAWBACK
 *             - WITHDRAWAL_HOLD
 *             - WITHDRAWAL_REFUND
 *             - REFERRAL_BONUS
 *             - CHECKIN_BONUS
 *             - TASK_BONUS
 *             - GIFTCODE_BONUS
 *             - ADMIN_ADJUSTMENT
 *         description: Lọc theo loại giao dịch
 *       - in: query
 *         name: from
 *         schema: { type: string, example: "2026-12-01" }
 *         description: Từ ngày (YYYY-MM-DD)
 *       - in: query
 *         name: to
 *         schema: { type: string, example: "2026-12-31" }
 *         description: Đến ngày (YYYY-MM-DD)
 *       - in: query
 *         name: page
 *         schema: { type: integer, minimum: 1, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, minimum: 1, maximum: 50, default: 20 }
 *     responses:
 *       200:
 *         description: Danh sách giao dịch ví kèm phân trang
 *       401:
 *         description: Chưa đăng nhập
 */
walletRouter.get(
  '/transactions',
  validate(listTransactionsQuerySchema, 'query'),
  walletController.listMyTransactions
);

export default walletRouter;
