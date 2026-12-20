import { Router } from 'express';
import mongoose from 'mongoose';
import { success } from '../utils/success.js';
import authRouter from './authRouter.js';

const router = Router();

router.get('/health', (_req, res) => {
  return success(res, {
    status: 'ok',
    db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

router.use('/auth', authRouter);

export default router;
