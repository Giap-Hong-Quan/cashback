import { Router } from 'express';
import mongoose from 'mongoose';
import { success } from '../utils/success.js';
import authRouter from './authRouter.js';
import linkRouter from './linkRouter.js';
import orderRouter from './orderRouter.js';

const router = Router();

router.get('/health', (_req, res) => {
  return success(res, {
    status: 'ok',
    db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

router.use('/auth', authRouter);
router.use('/links', linkRouter);
router.use('/orders', orderRouter);

export default router;
