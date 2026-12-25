import { Router } from 'express';
import { requireRole, verifyToken } from '../middlewares/authMiddleware.js';
import { validate } from '../middlewares/validateMiddleware.js';
import {
  listOrdersQuerySchema,
  syncAddlivetagSchema,
} from '../validators/orderValidator.js';
import * as orderController from '../controllers/orderController.js';

const orderRouter = Router();

orderRouter.use(verifyToken);

orderRouter.get('/', validate(listOrdersQuerySchema, 'query'), orderController.listOrders);
orderRouter.post(
  '/sync-addlivetag',
  requireRole('ADMIN'),
  validate(syncAddlivetagSchema),
  orderController.syncAddlivetagOrders
);

export default orderRouter;
