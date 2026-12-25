import { success } from '../utils/success.js';
import * as withdrawalService from '../servers/withdrawalService.js';

const getClientIp = (req) => {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || null;
};

export const getBanks = async (_req, res) => {
  const banks = withdrawalService.listSupportedBanks();
  return success(res, { items: banks }, 'Lấy danh sách ngân hàng thành công');
};

export const listMyBankAccounts = async (req, res) => {
  const items = await withdrawalService.listUserBankAccounts(req.user._id);
  return success(res, { items }, 'Lấy danh sách tài khoản ngân hàng thành công');
};

export const createMyBankAccount = async (req, res) => {
  const account = await withdrawalService.createUserBankAccount(req.user._id, req.body);
  return success(res, account, 'Lưu tài khoản ngân hàng thành công', 201);
};

export const deleteMyBankAccount = async (req, res) => {
  const deleted = await withdrawalService.deleteUserBankAccount(req.user._id, req.params.id);
  return success(res, deleted, 'Xóa tài khoản ngân hàng thành công');
};

export const createWithdrawal = async (req, res) => {
  const idempotencyKey = req.headers['idempotency-key'];
  const result = await withdrawalService.createWithdrawalRequest(
    req.user._id,
    req.body,
    idempotencyKey
  );
  const statusCode = result.idempotentReplay ? 200 : 201;
  const message = result.idempotentReplay
    ? 'Yêu cầu rút tiền đã được tạo trước đó'
    : 'Tạo yêu cầu rút tiền thành công';
  return success(res, result.withdrawal, message, statusCode);
};

export const listMyWithdrawals = async (req, res) => {
  const data = await withdrawalService.listUserWithdrawals(
    req.user._id,
    req.validatedQuery || req.query
  );
  return success(res, data, 'Lấy lịch sử rút tiền thành công');
};

export const cancelMyWithdrawal = async (req, res) => {
  const data = await withdrawalService.cancelUserWithdrawal(req.user._id, req.params.id);
  return success(res, data, 'Hủy lệnh rút tiền và hoàn số dư về ví thành công');
};

export const adminListWithdrawals = async (req, res) => {
  const data = await withdrawalService.listAdminWithdrawals(
    req.validatedQuery || req.query
  );
  return success(res, data, 'Lấy danh sách lệnh rút tiền thành công');
};

export const adminApproveWithdrawal = async (req, res) => {
  const data = await withdrawalService.approveWithdrawalAdmin(
    req.user._id,
    req.params.id,
    getClientIp(req)
  );
  return success(res, data, 'Đã duyệt lệnh rút tiền');
};

export const adminMarkPaidWithdrawal = async (req, res) => {
  const data = await withdrawalService.markPaidWithdrawalAdmin(
    req.user._id,
    req.params.id,
    getClientIp(req)
  );
  return success(res, data, 'Đã xác nhận chuyển khoản thành công');
};

export const adminRejectWithdrawal = async (req, res) => {
  const data = await withdrawalService.rejectWithdrawalAdmin(
    req.user._id,
    req.params.id,
    req.body.reason,
    getClientIp(req)
  );
  return success(res, data, 'Đã từ chối lệnh rút tiền và hoàn số dư về ví');
};
