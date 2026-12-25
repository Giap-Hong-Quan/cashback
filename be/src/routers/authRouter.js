import { Router } from 'express';
import * as authController from '../controllers/authController.js';
import { verifyToken } from '../middlewares/authMiddleware.js';
import { validate } from '../middlewares/validateMiddleware.js';
import { authRateLimit, otpRateLimit } from '../middlewares/rateLimitMiddleware.js';
import {
  forgotPasswordSchema,
  googleLoginSchema,
  loginSchema,
  refreshSchema,
  registerSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from '../validators/authValidator.js';

const authRouter = Router();

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: Đăng ký, đăng nhập (Email / SĐT / Google), refresh token, quên mật khẩu & xác minh email
 */

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Đăng ký tài khoản bằng Email hoặc Số điện thoại
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [password]
 *             properties:
 *               email: { type: string, example: "user@gmail.com" }
 *               phone: { type: string, example: "0987654321" }
 *               fullName: { type: string, example: "Nguyễn Văn A" }
 *               password: { type: string, minLength: 8, example: "12345678" }
 *               confirmPassword: { type: string, example: "12345678" }
 *               refCode: { type: string, example: "REFADMIN01" }
 *     responses:
 *       201:
 *         description: Đăng ký thành công, trả về user và accessToken
 *       400:
 *         description: Dữ liệu đầu vào không hợp lệ hoặc Email/SĐT đã tồn tại
 */
authRouter.post('/register', authRateLimit, validate(registerSchema), authController.register);

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Đăng nhập bằng Email hoặc Số điện thoại
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [identifier, password]
 *             properties:
 *               identifier: { type: string, example: "user@gmail.com" }
 *               password: { type: string, example: "12345678" }
 *     responses:
 *       200:
 *         description: Đăng nhập thành công, trả về user và accessToken (kèm httpOnly cookie refreshToken)
 *       401:
 *         description: Sai thông tin đăng nhập
 */
authRouter.post('/login', authRateLimit, validate(loginSchema), authController.login);

/**
 * @swagger
 * /auth/google:
 *   get:
 *     summary: Chuyển hướng sang trang đăng nhập Google OAuth
 *     tags: [Auth]
 *     parameters:
 *       - in: query
 *         name: ref
 *         schema: { type: string }
 *         description: Mã giới thiệu (tùy chọn)
 *     responses:
 *       302:
 *         description: Chuyển hướng sang Google OAuth
 *   post:
 *     summary: Đăng nhập / đăng ký nhanh bằng Google OAuth (idToken, accessToken hoặc code)
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               idToken: { type: string }
 *               accessToken: { type: string }
 *               code: { type: string }
 *               redirectUri: { type: string }
 *               refCode: { type: string }
 *     responses:
 *       200:
 *         description: Đăng nhập Google thành công
 *       400:
 *         description: Token/code Google không hợp lệ
 */
authRouter.get('/google', authController.googleRedirect);
authRouter.get('/google/callback', authController.googleCallback);
authRouter.post('/google', authRateLimit, validate(googleLoginSchema), authController.googleLogin);

/**
 * @swagger
 * /auth/refresh:
 *   post:
 *     summary: Làm mới accessToken từ refreshToken (cookie hoặc body)
 *     tags: [Auth]
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               refreshToken: { type: string }
 *     responses:
 *       200:
 *         description: Cấp mới accessToken thành công
 *       401:
 *         description: Refresh token không hợp lệ hoặc đã hết hạn
 */
authRouter.post('/refresh', validate(refreshSchema), authController.refresh);

/**
 * @swagger
 * /auth/logout:
 *   post:
 *     summary: Đăng xuất và thu hồi refreshToken
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Đăng xuất thành công
 *       401:
 *         description: Chưa đăng nhập
 */
authRouter.post('/logout', verifyToken, authController.logout);

/**
 * @swagger
 * /auth/forgot-password:
 *   post:
 *     summary: Gửi mã OTP 6 chữ số đặt lại mật khẩu về email
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties:
 *               email: { type: string, format: email, example: "user@gmail.com" }
 *     responses:
 *       200:
 *         description: Đã gửi mã OTP về email (nếu tồn tại)
 */
authRouter.post(
  '/forgot-password',
  otpRateLimit,
  validate(forgotPasswordSchema),
  authController.forgotPassword
);

/**
 * @swagger
 * /auth/reset-password:
 *   post:
 *     summary: Đặt lại mật khẩu mới bằng mã OTP
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, otp, newPassword]
 *             properties:
 *               email: { type: string, format: email, example: "user@gmail.com" }
 *               otp: { type: string, example: "123456" }
 *               newPassword: { type: string, minLength: 8, example: "newpass123" }
 *               confirmPassword: { type: string, example: "newpass123" }
 *     responses:
 *       200:
 *         description: Đổi mật khẩu thành công
 *       400:
 *         description: OTP sai hoặc đã hết hạn
 */
authRouter.post(
  '/reset-password',
  authRateLimit,
  validate(resetPasswordSchema),
  authController.resetPassword
);

/**
 * @swagger
 * /auth/verify-email:
 *   post:
 *     summary: Xác minh địa chỉ email bằng mã OTP 6 chữ số
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, otp]
 *             properties:
 *               email: { type: string, format: email, example: "user@gmail.com" }
 *               otp: { type: string, example: "123456" }
 *     responses:
 *       200:
 *         description: Xác minh email thành công
 *       400:
 *         description: OTP không hợp lệ hoặc đã hết hạn
 */
authRouter.post('/verify-email', authRateLimit, validate(verifyEmailSchema), authController.verifyEmail);

/**
 * @swagger
 * /auth/resend-verification:
 *   post:
 *     summary: Gửi lại mã OTP xác minh email cho tài khoản đang đăng nhập
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Đã gửi lại mã OTP xác minh
 *       401:
 *         description: Chưa đăng nhập
 */
authRouter.post('/resend-verification', verifyToken, otpRateLimit, authController.resendVerification);

/**
 * @swagger
 * /auth/me:
 *   get:
 *     summary: Lấy thông tin tài khoản đang đăng nhập
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Trả về thông tin user hiện tại
 *       401:
 *         description: Chưa đăng nhập hoặc token hết hạn
 */
authRouter.get('/me', verifyToken, authController.getMe);

export default authRouter;
