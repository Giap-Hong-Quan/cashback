import { success } from '../utils/success.js';
import * as linkService from '../servers/linkService.js';

const getBaseUrl = (req) => `${req.protocol}://${req.get('host')}`;

export const previewLink = async (req, res) => {
  const preview = await linkService.previewShopeeLink(req.body.url);
  return success(res, { preview }, 'Lấy thông tin sản phẩm thành công');
};

export const convertLink = async (req, res) => {
  const link = await linkService.convertShopeeLink(
    req.user,
    req.body.url,
    getBaseUrl(req)
  );
  return success(res, { link }, 'Tạo link hoàn tiền thành công', 201);
};

export const getMyLinks = async (req, res) => {
  const links = await linkService.listUserConvertedLinks(
    req.user._id,
    req.query.limit,
    getBaseUrl(req)
  );
  return success(res, { links }, 'Lấy lịch sử link thành công');
};

export const redirectShortLink = async (req, res) => {
  const link = await linkService.resolveShortCodeForRedirect(req.params.code);
  return res.redirect(302, link.affiliateUrl);
};
