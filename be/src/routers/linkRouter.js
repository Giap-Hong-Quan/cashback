import { Router } from 'express';
import { verifyToken } from '../middlewares/authMiddleware.js';
import { validate } from '../middlewares/validateMiddleware.js';
import { convertLinkSchema } from '../validators/linkValidator.js';
import * as linkController from '../controllers/linkController.js';

const linkRouter = Router();

/**
 * @swagger
 * tags:
 *   name: Links
 *   description: Xem trước hoàn tiền, chuyển đổi link Shopee Affiliate & lịch sử link đã tạo
 */

/**
 * @swagger
 * /links/preview:
 *   post:
 *     summary: Xem trước thông tin sản phẩm & tiền hoàn dự kiến (không cần đăng nhập)
 *     tags: [Links]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [url]
 *             properties:
 *               url:
 *                 type: string
 *                 example: "https://shopee.vn/product/507721220/53602914900"
 *                 description: Link đầy đủ hoặc link rút gọn Shopee (s.shopee.vn, shp.ee)
 *     responses:
 *       200:
 *         description: Trả về thông tin sản phẩm (tên, ảnh, giá, tiền hoàn dự kiến)
 *       400:
 *         description: Link không hợp lệ hoặc không thuộc Shopee
 */
linkRouter.post('/preview', validate(convertLinkSchema), linkController.previewLink);

/**
 * @swagger
 * /links/convert:
 *   post:
 *     summary: Chuyển đổi link Shopee sang link hoàn tiền gắn sub_id của user & lưu lịch sử
 *     tags: [Links]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [url]
 *             properties:
 *               url:
 *                 type: string
 *                 example: "https://s.shopee.vn/20y44UEmMA"
 *     responses:
 *       201:
 *         description: Tạo link hoàn tiền thành công (trả về affiliateUrl, trackingUrl và thông tin sản phẩm)
 *       400:
 *         description: Link không hợp lệ
 *       401:
 *         description: Chưa đăng nhập
 */
linkRouter.post('/convert', verifyToken, validate(convertLinkSchema), linkController.convertLink);

/**
 * @swagger
 * /links:
 *   get:
 *     summary: Lấy danh sách các liên kết hoàn tiền gần đây của user đang đăng nhập
 *     tags: [Links]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema: { type: integer, minimum: 1, maximum: 30, default: 10 }
 *         description: Số lượng link tối đa cần lấy
 *     responses:
 *       200:
 *         description: Danh sách link đã chuyển đổi gần nhất
 *       401:
 *         description: Chưa đăng nhập
 */
linkRouter.get('/', verifyToken, linkController.getMyLinks);

export default linkRouter;
