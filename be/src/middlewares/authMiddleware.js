import ApiError from '../exceptions/ApiError.js';
import User from '../models/userModel.js';
import { verifyAccessToken } from '../utils/token.js';

export const verifyToken = async (req, _res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;

  if (!token) {
    throw new ApiError(401, 'Vui lòng đăng nhập để tiếp tục');
  }

  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw new ApiError(401, 'Phiên đăng nhập đã hết hạn, vui lòng làm mới token');
    }
    throw new ApiError(401, 'Token xác thực không hợp lệ');
  }

  const user = await User.findById(decoded.sub);
  if (!user) {
    throw new ApiError(401, 'Tài khoản không tồn tại');
  }
  if (user.status !== 'ACTIVE') {
    throw new ApiError(403, 'Tài khoản đã bị khóa hoặc tạm ngưng');
  }

  req.user = user;
  return next();
};

export const requireRole = (...roles) => (req, _res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    throw new ApiError(403, 'Bạn không có quyền thực hiện thao tác này');
  }
  return next();
};
