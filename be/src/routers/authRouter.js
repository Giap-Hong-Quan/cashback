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
 *             properties:
 *               email: { type: string, example: "user@gmail.com" }
 *               phone: { type: string, example: "0987654321" }
 *               password: { type: string, example: "12345678" }
 *               confirmPassword: { type: string, example: "12345678" }
 *               refCode: { type: string, example: "REFADMIN01" }
 *     responses:
 *       201:
 *         description: Đăng ký thành công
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
 *             properties:
 *               identifier: { type: string, example: "user@gmail.com" }
 *               password: { type: string, example: "12345678" }
 *     responses:
 *       200:
 *         description: Đăng nhập thành công
 */
authRouter.post('/login', authRateLimit, validate(loginSchema), authController.login);

/**
 * @swagger
 * /auth/google:
 *   get:
 *     summary: Chuyển hướng sang trang đăng nhập Google OAuth
 *     tags: [Auth]
 *   post:
 *     summary: Đăng nhập / đăng ký nhanh bằng Google OAuth (idToken, accessToken hoặc code)
 *     tags: [Auth]
 */
authRouter.get('/google', authController.googleRedirect);
authRouter.get('/google/callback', authController.googleCallback);
authRouter.post('/google', authRateLimit, validate(googleLoginSchema), authController.googleLogin);

/**
 * @swagger
 * /auth/refresh:
 *   post:
 *     summary: Làm mới access token từ refresh token (cookie hoặc body)
 *     tags: [Auth]
 */
authRouter.post('/refresh', validate(refreshSchema), authController.refresh);

/**
 * @swagger
 * /auth/logout:
 *   post:
 *     summary: Đăng xuất và thu hồi refresh token
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 */
authRouter.post('/logout', verifyToken, authController.logout);

/**
 * @swagger
 * /auth/forgot-password:
 *   post:
 *     summary: Gửi mã OTP đặt lại mật khẩu về email
 *     tags: [Auth]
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
 *     summary: Đặt lại mật khẩu mới bằng OTP
 *     tags: [Auth]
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
 *     summary: Xác minh email bằng OTP
 *     tags: [Auth]
 */
authRouter.post('/verify-email', authRateLimit, validate(verifyEmailSchema), authController.verifyEmail);

/**
 * @swagger
 * /auth/resend-verification:
 *   post:
 *     summary: Gửi lại mã OTP xác minh email
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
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
 */
authRouter.get('/me', verifyToken, authController.getMe);

export default authRouter;
