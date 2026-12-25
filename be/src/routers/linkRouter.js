import { Router } from 'express';
import { verifyToken } from '../middlewares/authMiddleware.js';
import { validate } from '../middlewares/validateMiddleware.js';
import { convertLinkSchema } from '../validators/linkValidator.js';
import * as linkController from '../controllers/linkController.js';

const linkRouter = Router();

// Public: cho khách chưa đăng nhập xem trước tên, ảnh, giá & tiền hoàn dự kiến
linkRouter.post('/preview', validate(convertLinkSchema), linkController.previewLink);

// Cần đăng nhập: tạo link hoàn tiền gắn sub_id & lịch sử link
linkRouter.post('/convert', verifyToken, validate(convertLinkSchema), linkController.convertLink);
linkRouter.get('/', verifyToken, linkController.getMyLinks);

export default linkRouter;
