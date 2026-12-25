import { Router } from 'express';
import { verifyToken } from '../middlewares/authMiddleware.js';
import { validate } from '../middlewares/validateMiddleware.js';
import { createBankAccountSchema } from '../validators/walletValidator.js';
import * as withdrawalController from '../controllers/withdrawalController.js';

const bankRouter = Router();

/**
 * @swagger
 * tags:
 *   name: Banks
 *   description: Danh sách ngân hàng hỗ trợ và tài khoản ngân hàng đã lưu của user
 */

/**
 * @swagger
 * /banks:
 *   get:
 *     summary: Lấy danh sách ngân hàng Việt Nam hỗ trợ rút tiền (Public)
 *     tags: [Banks]
 *     responses:
 *       200:
 *         description: Danh sách ngân hàng (code, shortName, name)
 */
bankRouter.get('/banks', withdrawalController.getBanks);

/**
 * @swagger
 * /bank-accounts:
 *   get:
 *     summary: Lấy danh sách số tài khoản ngân hàng đã lưu của user
 *     tags: [Banks]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Danh sách tài khoản ngân hàng đã lưu
 *       401:
 *         description: Chưa đăng nhập
 */
bankRouter.get('/bank-accounts', verifyToken, withdrawalController.listMyBankAccounts);

/**
 * @swagger
 * /bank-accounts:
 *   post:
 *     summary: Lưu mới (hoặc cập nhật) một tài khoản ngân hàng nhận tiền
 *     tags: [Banks]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [bankCode, accountNumber, accountHolder]
 *             properties:
 *               bankCode: { type: string, example: "VCB" }
 *               accountNumber: { type: string, example: "1012345678" }
 *               accountHolder: { type: string, example: "NGUYEN VAN A" }
 *               isDefault: { type: boolean, example: true }
 *     responses:
 *       201:
 *         description: Lưu tài khoản ngân hàng thành công
 *       400:
 *         description: Dữ liệu không hợp lệ
 *       401:
 *         description: Chưa đăng nhập
 */
bankRouter.post(
  '/bank-accounts',
  verifyToken,
  validate(createBankAccountSchema),
  withdrawalController.createMyBankAccount
);

/**
 * @swagger
 * /bank-accounts/{id}:
 *   delete:
 *     summary: Xóa một tài khoản ngân hàng đã lưu của user
 *     tags: [Banks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *         description: ID tài khoản ngân hàng
 *     responses:
 *       200:
 *         description: Xóa thành công
 *       401:
 *         description: Chưa đăng nhập
 *       404:
 *         description: Không tìm thấy tài khoản ngân hàng
 */
bankRouter.delete('/bank-accounts/:id', verifyToken, withdrawalController.deleteMyBankAccount);

export default bankRouter;
