import { success } from '../utils/success.js';
import * as orderService from '../servers/orderService.js';

export const listOrders = async (req, res) => {
  const data = await orderService.listUserTransactions(
    req.user._id,
    req.validatedQuery || req.query
  );
  return success(res, data, 'Lấy lịch sử giao dịch thành công');
};

export const syncAddlivetagOrders = async (req, res) => {
  const stats = await orderService.syncOrdersFromAddlivetag(req.body);
  return success(res, stats, 'Đồng bộ đơn hàng từ Addlivetag thành công');
};
