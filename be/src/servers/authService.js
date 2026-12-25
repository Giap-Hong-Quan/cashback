import bcrypt from 'bcrypt';
import ApiError from '../exceptions/ApiError.js';
import User from '../models/userModel.js';
import RefreshToken from '../models/refreshTokenModel.js';
import VerificationToken from '../models/verificationTokenModel.js';
import { sendMail } from '../configs/nodeMailer.js';
import { buildWelcomeEmailHtml } from '../utils/emailTemplates.js';
import {
  generateOtp,
  generateRefCode,
  hashToken,
  normalizePhone,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../utils/token.js';

const OTP_TTL_MS = 10 * 60 * 1000; // 10 phút
const OTP_COOLDOWN_MS = 60 * 1000; // 60 giây

const createUniqueRefCode = async () => {
  for (let i = 0; i < 5; i += 1) {
    const code = generateRefCode();
    const exists = await User.exists({ refCode: code });
    if (!exists) return code;
  }
  throw new ApiError(500, 'Không thể khởi tạo mã giới thiệu, vui lòng thử lại');
};

const issueSessionTokens = async (user, meta = {}) => {
  const accessToken = signAccessToken(user);
  const { token: refreshToken, expiresAt } = signRefreshToken(user);

  await RefreshToken.create({
    userId: user._id,
    tokenHash: hashToken(refreshToken),
    userAgent: meta.userAgent || '',
    ipAddress: meta.ipAddress || '',
    expiresAt,
  });

  return { accessToken, refreshToken, refreshExpiresAt: expiresAt };
};

const createAndSendOtp = async (user, type) => {
  const otp = generateOtp();
  const expiresAt = new Date(Date.now() + OTP_TTL_MS);

  await VerificationToken.updateMany(
    { userId: user._id, type, usedAt: null },
    { $set: { usedAt: new Date() } }
  );

  await VerificationToken.create({
    userId: user._id,
    type,
    tokenHash: hashToken(otp),
    expiresAt,
  });

  const isReset = type === 'RESET_PASSWORD';
  const subject = isReset
    ? '[HoanTienS] Mã OTP đặt lại mật khẩu'
    : '[HoanTienS] Mã OTP xác minh email';

  const html = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #0f172a;">
      <h2>${isReset ? 'Đặt lại mật khẩu' : 'Xác minh địa chỉ email'}</h2>
      <p>Mã OTP của bạn là:</p>
      <p style="font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #059669;">${otp}</p>
      <p>Mã có hiệu lực trong <strong>10 phút</strong>. Không chia sẻ mã này cho bất kỳ ai.</p>
    </div>
  `;

  try {
    await sendMail({
      to: user.email,
      subject,
      text: `Ma OTP cua ban la: ${otp} (het han sau 10 phut).`,
      html,
    });
  } catch (err) {
    console.error('[Mailer] Gửi OTP thất bại:', err.message);
  }
};

const sendWelcomeEmailAsync = (user) => {
  if (!user?.email) return;
  const appUrl = (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/$/, '');
  const html = buildWelcomeEmailHtml({
    fullName: user.fullName,
    appUrl,
  });

  // Gửi nền (fire-and-forget) để không làm chậm tốc độ đăng ký / login Google
  sendMail({
    to: user.email,
    subject: 'Chào mừng bạn đến với HoanTienS!',
    html,
    text: `Xin chào ${user.fullName || 'bạn'}, chào mừng bạn đã tạo tài khoản thành công tại HoanTienS! Truy cập ${appUrl} để bắt đầu mua sắm Shopee nhận hoàn tiền.`,
  }).catch((err) => {
    console.error('[WelcomeEmail] Gửi email chào mừng thất bại:', err?.message);
  });
};

export const register = async (payload, meta) => {
  const email = payload.email?.toLowerCase();
  const phone = normalizePhone(payload.phone);

  if (email) {
    const existingEmail = await User.exists({ email });
    if (existingEmail) {
      throw new ApiError(409, 'Email này đã được đăng ký');
    }
  }

  if (phone) {
    const existingPhone = await User.exists({ phone });
    if (existingPhone) {
      throw new ApiError(409, 'Số điện thoại này đã được đăng ký');
    }
  }

  let referredBy = null;
  if (payload.refCode) {
    const referrer = await User.findOne({ refCode: payload.refCode.toUpperCase() });
    if (!referrer) {
      throw new ApiError(400, 'Mã giới thiệu không tồn tại');
    }
    referredBy = referrer._id;
  }

  const passwordHash = await bcrypt.hash(payload.password, 10);
  const refCode = await createUniqueRefCode();
  const defaultName =
    payload.fullName ||
    (email ? email.split('@')[0] : `Thành viên ${phone.slice(-4)}`);

  const user = await User.create({
    ...(email ? { email, emailVerifiedAt: new Date() } : {}),
    ...(phone ? { phone } : {}),
    passwordHash,
    fullName: defaultName,
    refCode,
    referredBy,
  });

  if (user.email) {
    sendWelcomeEmailAsync(user);
  }

  const tokens = await issueSessionTokens(user, meta);
  return {
    user: user.toSafeJSON(),
    ...tokens,
  };
};

export const login = async (payload, meta) => {
  const raw = (payload.identifier || payload.email || payload.phone || '').trim();
  const query = raw.includes('@')
    ? { email: raw.toLowerCase() }
    : { phone: normalizePhone(raw) };

  const user = await User.findOne(query).select('+passwordHash');
  if (!user) {
    throw new ApiError(401, 'Email/Số điện thoại hoặc mật khẩu không chính xác');
  }

  if (!user.passwordHash) {
    throw new ApiError(400, 'Tài khoản này đăng ký bằng Google, vui lòng đăng nhập với Google');
  }

  const isMatch = await bcrypt.compare(payload.password, user.passwordHash);
  if (!isMatch) {
    throw new ApiError(401, 'Email/Số điện thoại hoặc mật khẩu không chính xác');
  }

  if (user.status !== 'ACTIVE') {
    throw new ApiError(403, 'Tài khoản đã bị khóa hoặc tạm ngưng');
  }

  const tokens = await issueSessionTokens(user, meta);
  return {
    user: user.toSafeJSON(),
    ...tokens,
  };
};

export const getGoogleAuthUrl = (refCode = '') => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const redirectUri =
    process.env.GOOGLE_CALLBACK_URL ||
    `http://localhost:${process.env.PORT || 8000}/api/auth/google/callback`;

  if (!clientId) {
    throw new ApiError(500, 'Chưa cấu hình GOOGLE_CLIENT_ID');
  }

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    access_type: 'offline',
    prompt: 'select_account',
    ...(refCode ? { state: refCode } : {}),
  });

  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
};

const exchangeGoogleCode = async (code, redirectUri) => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const callbackUrl =
    redirectUri ||
    process.env.GOOGLE_CALLBACK_URL ||
    `http://localhost:${process.env.PORT || 8000}/api/auth/google/callback`;

  if (!clientId || !clientSecret) {
    throw new ApiError(500, 'Chưa cấu hình GOOGLE_CLIENT_ID hoặc GOOGLE_CLIENT_SECRET');
  }

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: callbackUrl,
      grant_type: 'authorization_code',
    }),
  });

  if (!res.ok) {
    throw new ApiError(401, 'Mã xác thực Google không hợp lệ hoặc đã hết hạn');
  }

  const tokenData = await res.json();
  return {
    idToken: tokenData.id_token,
    accessToken: tokenData.access_token,
  };
};

const fetchGoogleProfile = async ({ idToken, accessToken, code, redirectUri }) => {
  let finalIdToken = idToken;
  let finalAccessToken = accessToken;

  if (code) {
    const exchanged = await exchangeGoogleCode(code, redirectUri);
    finalIdToken = exchanged.idToken;
    finalAccessToken = exchanged.accessToken;
  }

  let response;
  if (finalIdToken) {
    response = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(finalIdToken)}`
    );
  } else {
    response = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${finalAccessToken}` },
    });
  }

  if (!response.ok) {
    throw new ApiError(401, 'Token Google không hợp lệ hoặc đã hết hạn');
  }

  const profile = await response.json();
  if (!profile.sub || !profile.email) {
    throw new ApiError(401, 'Không lấy được thông tin tài khoản Google');
  }

  if (finalIdToken && process.env.GOOGLE_CLIENT_ID && profile.aud !== process.env.GOOGLE_CLIENT_ID) {
    throw new ApiError(401, 'Token Google không khớp ứng dụng');
  }

  return {
    googleId: String(profile.sub),
    email: String(profile.email).toLowerCase(),
    fullName: profile.name || profile.email.split('@')[0],
    avatarUrl: profile.picture || null,
  };
};

export const googleLogin = async (payload, meta) => {
  const profile = await fetchGoogleProfile(payload);

  let user = await User.findOne({
    $or: [{ googleId: profile.googleId }, { email: profile.email }],
  });

  if (user) {
    if (user.status !== 'ACTIVE') {
      throw new ApiError(403, 'Tài khoản đã bị khóa hoặc tạm ngưng');
    }

    let needSave = false;
    if (!user.googleId) {
      user.googleId = profile.googleId;
      needSave = true;
    }
    if (!user.emailVerifiedAt) {
      user.emailVerifiedAt = new Date();
      needSave = true;
    }
    if (!user.avatarUrl && profile.avatarUrl) {
      user.avatarUrl = profile.avatarUrl;
      needSave = true;
    }
    if (needSave) await user.save();
  } else {
    let referredBy = null;
    if (payload.refCode) {
      const referrer = await User.findOne({ refCode: payload.refCode.toUpperCase() });
      if (referrer) referredBy = referrer._id;
    }

    const refCode = await createUniqueRefCode();
    user = await User.create({
      googleId: profile.googleId,
      email: profile.email,
      fullName: profile.fullName,
      avatarUrl: profile.avatarUrl,
      emailVerifiedAt: new Date(),
      refCode,
      referredBy,
    });

    sendWelcomeEmailAsync(user);
  }

  const tokens = await issueSessionTokens(user, meta);
  return {
    user: user.toSafeJSON(),
    ...tokens,
  };
};

export const refresh = async (rawRefreshToken, meta) => {
  if (!rawRefreshToken) {
    throw new ApiError(401, 'Thiếu refresh token');
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(rawRefreshToken);
  } catch {
    throw new ApiError(401, 'Refresh token không hợp lệ hoặc đã hết hạn');
  }

  const stored = await RefreshToken.findOne({
    tokenHash: hashToken(rawRefreshToken),
    userId: decoded.sub,
    revokedAt: null,
    expiresAt: { $gt: new Date() },
  });

  if (!stored) {
    throw new ApiError(401, 'Refresh token đã bị thu hồi hoặc không tồn tại');
  }

  const user = await User.findById(decoded.sub);
  if (!user || user.status !== 'ACTIVE') {
    throw new ApiError(403, 'Tài khoản không khả dụng');
  }

  // Xoay vòng refresh token (thu hồi token cũ, cấp cặp mới)
  stored.revokedAt = new Date();
  await stored.save();

  const tokens = await issueSessionTokens(user, meta);
  return {
    user: user.toSafeJSON(),
    ...tokens,
  };
};

export const logout = async (rawRefreshToken, userId) => {
  if (rawRefreshToken) {
    await RefreshToken.updateOne(
      { tokenHash: hashToken(rawRefreshToken), revokedAt: null },
      { $set: { revokedAt: new Date() } }
    );
    return;
  }

  if (userId) {
    await RefreshToken.updateMany(
      { userId, revokedAt: null },
      { $set: { revokedAt: new Date() } }
    );
  }
};

export const forgotPassword = async ({ email }) => {
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    return;
  }

  const latest = await VerificationToken.findOne({
    userId: user._id,
    type: 'RESET_PASSWORD',
  }).sort({ createdAt: -1 });

  if (latest && Date.now() - latest.createdAt.getTime() < OTP_COOLDOWN_MS) {
    throw new ApiError(429, 'Vui lòng đợi 60 giây trước khi yêu cầu gửi lại mã OTP');
  }

  await createAndSendOtp(user, 'RESET_PASSWORD');
};

export const resetPassword = async ({ email, otp, newPassword }) => {
  const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
  if (!user) {
    throw new ApiError(400, 'Mã OTP không đúng hoặc đã hết hạn');
  }

  const tokenDoc = await VerificationToken.findOne({
    userId: user._id,
    type: 'RESET_PASSWORD',
    tokenHash: hashToken(otp),
    usedAt: null,
    expiresAt: { $gt: new Date() },
  });

  if (!tokenDoc) {
    throw new ApiError(400, 'Mã OTP không đúng hoặc đã hết hạn');
  }

  user.passwordHash = await bcrypt.hash(newPassword, 10);
  await user.save();

  tokenDoc.usedAt = new Date();
  await tokenDoc.save();

  // Đăng xuất toàn bộ thiết bị cũ sau khi đổi mật khẩu
  await RefreshToken.updateMany(
    { userId: user._id, revokedAt: null },
    { $set: { revokedAt: new Date() } }
  );
};

export const verifyEmail = async ({ email, otp }) => {
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    throw new ApiError(400, 'Mã OTP không đúng hoặc đã hết hạn');
  }

  if (user.emailVerifiedAt) {
    return user.toSafeJSON();
  }

  const tokenDoc = await VerificationToken.findOne({
    userId: user._id,
    type: 'EMAIL_VERIFY',
    tokenHash: hashToken(otp),
    usedAt: null,
    expiresAt: { $gt: new Date() },
  });

  if (!tokenDoc) {
    throw new ApiError(400, 'Mã OTP không đúng hoặc đã hết hạn');
  }

  user.emailVerifiedAt = new Date();
  await user.save();

  tokenDoc.usedAt = new Date();
  await tokenDoc.save();

  return user.toSafeJSON();
};

export const resendVerification = async (user) => {
  if (!user.email) {
    throw new ApiError(400, 'Tài khoản chưa liên kết địa chỉ email');
  }
  if (user.emailVerifiedAt) {
    throw new ApiError(400, 'Email của bạn đã được xác minh');
  }

  const latest = await VerificationToken.findOne({
    userId: user._id,
    type: 'EMAIL_VERIFY',
  }).sort({ createdAt: -1 });

  if (latest && Date.now() - latest.createdAt.getTime() < OTP_COOLDOWN_MS) {
    throw new ApiError(429, 'Vui lòng đợi 60 giây trước khi gửi lại mã xác minh');
  }

  await createAndSendOtp(user, 'EMAIL_VERIFY');
};
