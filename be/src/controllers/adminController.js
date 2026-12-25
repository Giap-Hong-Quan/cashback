import { success } from '../utils/success.js';
import * as adminService from '../servers/adminService.js';

const getClientIp = (req) => {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || null;
};

export const getOverview = async (_req, res) => {
  const data = await adminService.getAdminOverview();
  return success(res, data, 'Lấy thống kê tổng quan Admin thành công');
};

export const listOrders = async (req, res) => {
  const data = await adminService.listAdminOrders(req.validatedQuery || req.query);
  return success(res, data, 'Lấy danh sách đơn hàng hệ thống thành công');
};

export const listUsers = async (req, res) => {
  const data = await adminService.listAdminUsers(req.validatedQuery || req.query);
  return success(res, data, 'Lấy danh sách người dùng thành công');
};

export const updateUserStatus = async (req, res) => {
  const data = await adminService.updateUserStatusAdmin({
    adminId: req.user._id,
    targetUserId: req.params.id,
    status: req.body.status,
    reason: req.body.reason,
    ipAddress: getClientIp(req),
  });
  return success(res, data, 'Cập nhật trạng thái tài khoản thành công');
};

export const listAuditLogs = async (req, res) => {
  const data = await adminService.listAdminAuditLogs(req.validatedQuery || req.query);
  return success(res, data, 'Lấy nhật ký kiểm toán thành công');
};
