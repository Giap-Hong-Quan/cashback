import { Router } from 'express';
import mongoose from 'mongoose';
import { success } from '../utils/success.js';
import authRouter from './authRouter.js';
import linkRouter from './linkRouter.js';
import orderRouter from './orderRouter.js';
import walletRouter from './walletRouter.js';
import bankRouter from './bankRouter.js';
import withdrawalRouter from './withdrawalRouter.js';
import adminRouter from './adminRouter.js';
import checkinRouter from './checkinRouter.js';
import notificationRouter from './notificationRouter.js';
import rewardRouter from './rewardRouter.js';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: System
 *   description: Kiểm tra trạng thái hoạt động của hệ thống
 */

/**
 * @swagger
 * /health:
 *   get:
 *     summary: Kiểm tra trạng thái server và kết nối MongoDB
 *     tags: [System]
 *     responses:
 *       200:
 *         description: Server hoạt động bình thường
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 message: { type: string, example: "success" }
 *                 data:
 *                   type: object
 *                   properties:
 *                     status: { type: string, example: "ok" }
 *                     db: { type: string, example: "connected" }
 */
router.get('/health', (_req, res) => {
  return success(res, {
    status: 'ok',
    db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

router.use('/auth', authRouter);
router.use('/links', linkRouter);
router.use('/orders', orderRouter);
router.use('/wallet', walletRouter);
router.use('/withdrawals', withdrawalRouter);
router.use('/checkins', checkinRouter);
router.use('/rewards', rewardRouter);
router.use('/notifications', notificationRouter);
router.use('/admin', adminRouter);
router.use('/', bankRouter);

export default router;
