import { success } from '../utils/success.js';
import * as walletService from '../servers/walletService.js';

const getClientIp = (req) => {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || null;
};

export const getMyWallet = async (req, res) => {
  const data = await walletService.getWalletSummary(req.user._id);
  return success(res, data, 'Lấy thông tin ví thành công');
};

export const listMyTransactions = async (req, res) => {
  const data = await walletService.listWalletTransactions(
    req.user._id,
    req.validatedQuery || req.query
  );
  return success(res, data, 'Lấy lịch sử biến động số dư thành công');
};

export const adminAdjustBalance = async (req, res) => {
  const data = await walletService.adminAdjustUserBalance({
    adminId: req.user._id,
    targetUserId: req.params.id,
    amount: req.body.amount,
    reason: req.body.reason,
    ipAddress: getClientIp(req),
  });
  return success(res, data, 'Điều chỉnh số dư ví thành công');
};
