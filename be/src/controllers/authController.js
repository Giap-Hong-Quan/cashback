import * as authService from '../servers/authService.js';
import { success } from '../utils/success.js';
import { clearRefreshCookie, setRefreshCookie } from '../utils/token.js';

const getClientMeta = (req) => ({
  userAgent: req.headers['user-agent'] || '',
  ipAddress: req.headers['x-forwarded-for'] || req.socket.remoteAddress || '',
});

export const register = async (req, res) => {
  const result = await authService.register(req.body, getClientMeta(req));
  setRefreshCookie(res, result.refreshToken, result.refreshExpiresAt);

  return success(
    res,
    {
      user: result.user,
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    },
    'Đăng ký tài khoản thành công',
    201
  );
};

export const login = async (req, res) => {
  const result = await authService.login(req.body, getClientMeta(req));
  setRefreshCookie(res, result.refreshToken, result.refreshExpiresAt);

  return success(
    res,
    {
      user: result.user,
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    },
    'Đăng nhập thành công'
  );
};

export const googleRedirect = (req, res) => {
  const refCode = typeof req.query.ref === 'string' ? req.query.ref : '';
  const url = authService.getGoogleAuthUrl(refCode);
  return res.redirect(url);
};

export const googleCallback = async (req, res) => {
  const { code, state } = req.query;
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';

  if (!code) {
    return res.redirect(`${clientUrl}/login?error=google_auth_cancelled`);
  }

  const result = await authService.googleLogin(
    { code: String(code), refCode: typeof state === 'string' ? state : undefined },
    getClientMeta(req)
  );
  setRefreshCookie(res, result.refreshToken, result.refreshExpiresAt);

  return res.redirect(
    `${clientUrl}/auth/google/callback?accessToken=${encodeURIComponent(result.accessToken)}`
  );
};

export const googleLogin = async (req, res) => {
  const result = await authService.googleLogin(req.body, getClientMeta(req));
  setRefreshCookie(res, result.refreshToken, result.refreshExpiresAt);

  return success(
    res,
    {
      user: result.user,
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    },
    'Đăng nhập Google thành công'
  );
};

export const refresh = async (req, res) => {
  const rawToken = req.cookies?.refreshToken || req.body?.refreshToken;
  const result = await authService.refresh(rawToken, getClientMeta(req));
  setRefreshCookie(res, result.refreshToken, result.refreshExpiresAt);

  return success(
    res,
    {
      user: result.user,
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    },
    'Làm mới token thành công'
  );
};

export const logout = async (req, res) => {
  const rawToken = req.cookies?.refreshToken || req.body?.refreshToken;
  await authService.logout(rawToken, req.user?._id);
  clearRefreshCookie(res);

  return success(res, null, 'Đăng xuất thành công');
};

export const forgotPassword = async (req, res) => {
  await authService.forgotPassword(req.body);
  return success(res, null, 'Nếu email tồn tại trong hệ thống, mã OTP đặt lại mật khẩu đã được gửi');
};

export const resetPassword = async (req, res) => {
  await authService.resetPassword(req.body);
  clearRefreshCookie(res);
  return success(res, null, 'Đặt lại mật khẩu thành công, vui lòng đăng nhập lại');
};

export const verifyEmail = async (req, res) => {
  const user = await authService.verifyEmail(req.body);
  return success(res, { user }, 'Xác minh email thành công');
};

export const resendVerification = async (req, res) => {
  await authService.resendVerification(req.user);
  return success(res, null, 'Đã gửi lại mã OTP xác minh tới email của bạn');
};

export const getMe = async (req, res) => {
  return success(res, { user: req.user.toSafeJSON() }, 'Lấy thông tin tài khoản thành công');
};
