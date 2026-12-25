const escapeHtml = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export const buildWelcomeEmailHtml = ({ fullName, appUrl }) => {
  const safeName = escapeHtml(fullName || 'bạn');
  const targetUrl = appUrl || 'http://localhost:5173';
  const year = new Date().getFullYear();

  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Chào mừng đến với HoanTienS</title>
</head>
<body style="margin:0;padding:0;background-color:#FFF7F2;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0F172A;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FFF7F2;padding:32px 14px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background-color:#FFFFFF;border-radius:20px;overflow:hidden;border:1px solid #FDE4D8;box-shadow:0 12px 32px rgba(238,77,45,0.08);">
          <!-- Top Gradient Accent -->
          <tr>
            <td style="height:6px;background:linear-gradient(90deg,#D73211 0%,#EE4D2D 55%,#FF7337 100%);font-size:0;line-height:0;">&nbsp;</td>
          </tr>

          <!-- Header Brand -->
          <tr>
            <td align="center" style="padding:30px 28px 22px;border-bottom:1px solid #FFF1EA;">
              <div style="font-size:26px;font-weight:800;letter-spacing:-0.5px;color:#0F172A;line-height:1.2;">
                HoanTien<span style="color:#EE4D2D;">S</span>
              </div>
              <div style="font-size:13px;color:#64748B;margin-top:6px;">
                Nền tảng hoàn tiền mua sắm Shopee tự động
              </div>
            </td>
          </tr>

          <!-- Main Body -->
          <tr>
            <td style="padding:28px 30px 10px;">
              <p style="margin:0 0 14px;font-size:15px;line-height:1.6;color:#0F172A;">
                Xin chào <strong>${safeName}</strong>,
              </p>
              <p style="margin:0 0 14px;font-size:14.5px;line-height:1.68;color:#475569;">
                Chào mừng bạn đã tạo tài khoản thành công tại <strong style="color:#0F172A;">HoanTien<span style="color:#EE4D2D;">S</span></strong>! Từ bây giờ, mỗi lần mua sắm Shopee bạn đều có thể nhận thêm tiền hoàn về ví hoàn toàn miễn phí.
              </p>

              <!-- 3 Feature Highlights -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:18px 0 24px;background-color:#FFF9F5;border:1px solid #FFE4D6;border-radius:14px;">
                <tr>
                  <td style="padding:16px 18px;">
                    <div style="font-size:13px;font-weight:700;color:#0F172A;margin-bottom:10px;">
                      3 bước nhận hoàn tiền cực đơn giản:
                    </div>
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="font-size:13px;color:#475569;line-height:1.6;">
                      <tr>
                        <td style="padding:3px 0;"><strong style="color:#EE4D2D;">1.</strong> Dán link sản phẩm Shopee vào <strong>HoanTienS</strong> để lấy link hoàn tiền.</td>
                      </tr>
                      <tr>
                        <td style="padding:3px 0;"><strong style="color:#EE4D2D;">2.</strong> Mua hàng như bình thường — giữ nguyên mọi mã Freeship &amp; Voucher sàn.</td>
                      </tr>
                      <tr>
                        <td style="padding:3px 0;"><strong style="color:#EE4D2D;">3.</strong> Đơn hoàn thành, tiền tự cộng vào ví &amp; rút về ngân hàng <strong>0đ phí</strong>.</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <!-- CTA Button -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:6px 0 24px;">
                <tr>
                  <td align="center">
                    <a href="${targetUrl}" target="_blank" style="display:inline-block;padding:13px 30px;background:linear-gradient(135deg,#EE4D2D 0%,#FF7337 100%);color:#FFFFFF;font-size:14.5px;font-weight:700;text-decoration:none;border-radius:12px;box-shadow:0 8px 20px rgba(238,77,45,0.28);">
                      Bắt Đầu Hoàn Tiền Ngay &rarr;
                    </a>
                  </td>
                </tr>
              </table>

              <!-- Tip Box -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;margin-bottom:20px;">
                <tr>
                  <td style="padding:14px 16px;">
                    <div style="font-size:12.5px;font-weight:700;color:#0F172A;margin-bottom:4px;">
                      &#128161; Mẹo nhỏ nhận thưởng nhanh:
                    </div>
                    <div style="font-size:12.5px;line-height:1.6;color:#64748B;">
                      Đừng quên <strong>Điểm danh mỗi ngày</strong> để nhận +50đ đến +300đ và hoàn thành <strong>đơn hàng đầu tiên</strong> để nhận thêm thưởng ngay vào ví nhé!
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center" style="padding:16px 24px 24px;border-top:1px solid #F1F5F9;font-size:11.5px;color:#94A3B8;line-height:1.5;">
              &copy; ${year} HoanTienS. Tất cả quyền được bảo lưu.<br />
              Email này được gửi tự động khi bạn tạo tài khoản mới trên HoanTienS.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
};
