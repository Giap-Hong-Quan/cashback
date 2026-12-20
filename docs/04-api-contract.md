# 04. Hợp đồng API (API Contract)

> Bản nâng cấp từ `danh-sach-api-hoantienms.xlsx`: đã **bổ sung các luồng bị thiếu** (Preview link chưa login, Upload ảnh, Admin Support Ticket, Admin Batch Mark Paid, Import/Sync đơn tay, Fraud Alerts, Bot Status) và **loại bỏ/sửa thiết kế** các endpoint thừa hoặc có rủi ro bảo mật (`links/resolve`, `GET bot/link-token`).

---

## 1. Quy ước chung (Response Envelope & Error Codes)

### Response thành công
```json
{
  "success": true,
  "data": {},
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 120,
    "totalPages": 6
  }
}
```
*(Trường `meta` chỉ xuất hiện ở các endpoint có phân trang).*

### Response lỗi
```json
{
  "success": false,
  "error": {
    "code": "INSUFFICIENT_BALANCE",
    "message": "Số dư khả dụng không đủ để tạo lệnh rút tiền.",
    "details": {}
  }
}
```

### Mã lỗi chuẩn (Standard Error Codes)
| HTTP | Code | Ý nghĩa |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Dữ liệu đầu vào sai định dạng |
| 400 | `UNSUPPORTED_PLATFORM_URL` | Link không thuộc sàn TMĐT được hỗ trợ / ngoài whitelist |
| 400 | `WITHDRAW_BELOW_MIN` / `WITHDRAW_INVALID_STEP` | Dưới hạn mức tối thiểu hoặc không chia hết 1.000đ |
| 400 | `INSUFFICIENT_BALANCE` | Số dư khả dụng không đủ |
| 400 | `GIFTCODE_INVALID` / `GIFTCODE_EXPIRED` / `GIFTCODE_ALREADY_USED` | Lỗi đổi giftcode |
| 401 | `UNAUTHORIZED` / `TOKEN_EXPIRED` | Chưa đăng nhập hoặc JWT hết hạn |
| 403 | `FORBIDDEN` / `ACCOUNT_BANNED` | Không đủ quyền hoặc tài khoản bị khóa |
| 409 | `ALREADY_CHECKED_IN` / `TASK_ALREADY_CLAIMED` / `DUPLICATE_REQUEST` | Xung đột trạng thái / trùng idempotency |
| 429 | `RATE_LIMITED` | Gửi quá nhiều yêu cầu |

---

## 2. Danh sách API đầy đủ theo Module

### 2.1. Auth & User
| Method | Endpoint | Auth | Ưu tiên | Ghi chú |
|---|---|---|---|---|
| POST | `/api/auth/register` | Public | MVP | Nhận `refCode` tùy chọn; tạo ví mặc định trong cùng transaction |
| POST | `/api/auth/login` | Public | MVP | Rate limit; trả `accessToken` + `refreshToken` (hoặc httpOnly cookie) |
| POST | `/api/auth/refresh` | Public | MVP | Xoay vòng refresh token |
| POST | `/api/auth/logout` | User | MVP | Thu hồi refresh token hiện tại |
| POST | `/api/auth/forgot-password` | Public | MVP | Gửi OTP/link đặt lại mật khẩu |
| POST | `/api/auth/reset-password` | Public | MVP | |
| POST | `/api/auth/google` | Public | P1 | Đăng nhập Google OAuth |
| POST | `/api/auth/verify-email` | Public | P1 | Xác minh email |
| POST | `/api/auth/resend-verification` | User | P1 | Gửi lại mã xác minh (rate limit 60s) |
| GET | `/api/users/me` | User | MVP | Trả profile + `refCode` + trạng thái `telegramLinked` |
| PATCH | `/api/users/me` | User | MVP | Cập nhật hồ sơ → trigger tiến độ nhiệm vụ |
| PATCH | `/api/users/me/password` | User | MVP | Đổi mật khẩu |

### 2.2. Link hoàn tiền & Sản phẩm đã lưu
| Method | Endpoint | Auth | Ưu tiên | Ghi chú |
|---|---|---|---|---|
| GET | `/api/platforms` | Public | MVP | Danh sách sàn đang bật + tỷ lệ hoàn tối đa |
| POST | `/api/links/preview` | Public | MVP | **Mới:** Cho khách chưa login dán link xem mức hoàn ước tính (rate limit) |
| POST | `/api/links/convert` | User | MVP | Resolve nội bộ theo whitelist + trả link affiliate gắn `sub_id` |
| GET | `/r/:code` | Public | MVP | Redirect sang link affiliate + tăng `click_count` |
| GET | `/api/links/history` | User | P1 | Lịch sử link đã convert (phân trang) |
| GET | `/api/saved-products` | User | P1 | Danh sách sản phẩm đã lưu |
| POST | `/api/saved-products` | User | P1 | Lưu sản phẩm từ kết quả convert |
| DELETE | `/api/saved-products/:id` | User | P1 | Xóa sản phẩm đã lưu |

*(Đã bỏ `POST /api/links/resolve` khỏi public API để tránh SSRF — xử lý nội bộ trong `LinksService`).*

### 2.3. Đơn hàng, Ví & Rút tiền
| Method | Endpoint | Auth | Ưu tiên | Ghi chú |
|---|---|---|---|---|
| GET | `/api/orders` | User | MVP | Danh sách đơn + thông tin hoàn tiền (lọc `cashbackStatus`, `platformId`, ngày) |
| GET | `/api/orders/:id` | User | MVP | Chi tiết đơn hàng |
| GET | `/api/orders/stats` | User | P1 | Thống kê tổng đơn, đang chờ duyệt, đã nhận |
| GET | `/api/wallet` | User | MVP | `availableBalance`, `pendingBalance`, `totalEarned`, `totalWithdrawn` |
| GET | `/api/wallet/transactions` | User | MVP | Sổ cái biến động số dư (lọc theo `type`, khoảng ngày) |
| GET | `/api/banks` | Public | MVP | Danh sách ngân hàng VN hỗ trợ |
| GET | `/api/bank-accounts` | User | P1 | STK ngân hàng đã lưu |
| POST | `/api/bank-accounts` | User | P1 | Lưu STK mới |
| PATCH | `/api/bank-accounts/:id` | User | P1 | **Mới:** Cập nhật / đặt làm STK mặc định |
| DELETE | `/api/bank-accounts/:id` | User | P1 | Xóa STK đã lưu |
| POST | `/api/withdrawals` | User | MVP | Bắt buộc header `Idempotency-Key`; trừ số dư trong transaction có row lock |
| GET | `/api/withdrawals` | User | MVP | Lịch sử lệnh rút tiền |
| DELETE | `/api/withdrawals/:id` | User | P1 | Hủy lệnh rút khi còn `PENDING` + hoàn ví |

### 2.4. Referral, Gamification, Bot, Thông báo & Hỗ trợ
| Method | Endpoint | Auth | Ưu tiên | Ghi chú |
|---|---|---|---|---|
| GET | `/api/referrals/me` | User | P1 | Link giới thiệu, % F1, số click, số F1, tiền chờ duyệt & đã nhận |
| GET | `/api/referrals/commissions` | User | P1 | Lịch sử hoa hồng F1 |
| GET | `/api/referrals/orders` | User | P1 | Đơn hàng của thành viên F1 |
| GET | `/api/referrals/network` | User | P1 | Danh sách thành viên F1 |
| POST | `/api/referrals/click` | Public | P1 | Ghi nhận click `?ref=...` (chống spam theo IP/fingerprint) |
| GET | `/api/checkin/status` | User | P2 | Chuỗi streak hiện tại & trạng thái 7 ngày |
| POST | `/api/checkin` | User | P2 | Điểm danh hôm nay (unique theo `UTC+7` date) |
| GET | `/api/tasks` | User | P2 | Danh sách nhiệm vụ + tiến độ + trạng thái |
| POST | `/api/tasks/:id/claim` | User | P2 | Nhận thưởng nhiệm vụ đạt 100% |
| POST | `/api/giftcodes/redeem` | User | P2 | Đổi mã quà tặng (không phân biệt hoa/thường) |
| GET | `/api/giftcodes/history` | User | P2 | Lịch sử đổi mã + tổng thưởng |
| GET | `/api/bot/status` | User | P1 | **Mới:** Kiểm tra trạng thái liên kết Telegram |
| POST | `/api/bot/link-token` | User | P1 | **Sửa từ GET → POST:** Sinh token 1 lần, TTL 10 phút |
| DELETE | `/api/bot/link` | User | P1 | Hủy liên kết Telegram |
| POST | `/api/webhooks/telegram` | Service | P1 | Xác thực header `X-Telegram-Bot-Api-Secret-Token` |
| GET | `/api/notifications` | User | P1 | Danh sách thông báo + `unreadCount` |
| PATCH | `/api/notifications/:id/read` | User | P1 | Đánh dấu đã đọc |
| POST | `/api/notifications/read-all` | User | P1 | Đánh dấu đọc tất cả |
| POST | `/api/uploads/presigned-url` | User | P1 | **Mới:** Lấy URL upload ảnh (avatar / ảnh chụp đơn khiếu nại) |
| POST | `/api/support/tickets` | User | P2 | Tạo yêu cầu hỗ trợ / khiếu nại thiếu đơn |
| GET | `/api/support/tickets` | User | P2 | Danh sách ticket của tôi |
| GET | `/api/support/tickets/:id` | User | P2 | **Mới:** Chi tiết ticket & lịch sử tin nhắn |
| POST | `/api/support/tickets/:id/messages` | User | P2 | **Mới:** Phản hồi thêm thông tin/ảnh trong ticket |

### 2.5. Admin & Hệ thống
| Method | Endpoint | Auth | Ưu tiên | Ghi chú |
|---|---|---|---|---|
| GET | `/api/config/public` | Public | **MVP** | **Đẩy lên MVP:** min rút, bước rút, lịch duyệt, thông báo bảo trì |
| GET | `/api/health` | Public | MVP | Health check DB & Redis |
| GET | `/api/admin/dashboard` | Admin | P1 | Thống kê user, đơn, hoa hồng sàn vs cashback đã chia |
| GET | `/api/admin/users` | Admin | MVP | Tìm kiếm & lọc người dùng |
| GET | `/api/admin/users/:id` | Admin | MVP | Chi tiết ví, đơn hàng, F1, lịch sử rút |
| PATCH | `/api/admin/users/:id/status` | Admin | MVP | Khóa / mở khóa (bắt buộc `reason` + audit log) |
| POST | `/api/admin/users/:id/adjust-balance` | Admin | P1 | Cộng/trừ ví thủ công (bắt buộc `reason` + ledger + audit log) |
| GET | `/api/admin/platforms` | Admin | MVP | **Mới:** Quản lý danh sách sàn |
| PATCH | `/api/admin/platforms/:id` | Admin | MVP | **Mới:** Bật/tắt sàn, đổi `user_share_ratio`, `hold_days` |
| GET | `/api/admin/orders` | Admin | MVP | Danh sách đơn toàn hệ thống |
| PATCH | `/api/admin/orders/:id` | Admin | P1 | Cập nhật/duyệt đơn thủ công (audit log) |
| POST | `/api/admin/orders/sync` | Admin | MVP | **Mới:** Trigger đồng bộ đơn từ sàn ngay lập tức |
| POST | `/api/admin/orders/import` | Admin | P1 | **Mới:** Import CSV báo cáo đối soát thủ công |
| GET | `/api/admin/withdrawals` | Admin | MVP | Lọc theo trạng thái (`PENDING`, `APPROVED`...) |
| POST | `/api/admin/withdrawals/:id/approve` | Admin | MVP | Chuyển `PENDING → APPROVED` |
| POST | `/api/admin/withdrawals/:id/reject` | Admin | MVP | Từ chối + hoàn tiền vào ví trong cùng transaction |
| POST | `/api/admin/withdrawals/:id/mark-paid` | Admin | MVP | Đánh dấu đã chuyển khoản (`PAID`) |
| POST | `/api/admin/withdrawals/batch-mark-paid` | Admin | P1 | **Mới:** Đánh dấu `PAID` hàng loạt theo lô T3/T6 |
| GET | `/api/admin/withdrawals/export` | Admin | P1 | Xuất CSV/Excel cho ngân hàng |
| GET/POST/PATCH/DELETE | `/api/admin/tasks(/:id)` | Admin | P2 | Tách đủ CRUD cho Nhiệm vụ |
| GET/POST/PATCH/DELETE | `/api/admin/giftcodes(/:id)` | Admin | P2 | Đủ CRUD + `GET /api/admin/giftcodes/:id/redemptions` |
| GET/PATCH | `/api/admin/tickets(/:id)` | Admin | P2 | **Mới:** Quản lý ticket + `POST /api/admin/tickets/:id/messages` |
| POST | `/api/admin/notifications/broadcast` | Admin | P2 | **Mới:** Gửi thông báo toàn hệ thống |
| GET/PATCH | `/api/admin/fraud-alerts(/:id)` | Admin | P1 | **Mới:** Xem & xử lý cảnh báo gian lận |
| GET/PUT | `/api/admin/settings` | Admin | MVP | Xem & cập nhật cấu hình hệ thống (audit log) |
| GET | `/api/admin/audit-logs` | Admin | P1 | Tra cứu nhật ký thao tác Admin |

### 2.6. Webhooks, Cron Jobs & Dev Simulation
| Loại | Tên / Endpoint | Ưu tiên | Mô tả |
|---|---|---|---|
| Webhook | `POST /api/webhooks/affiliate/:platform` | MVP | Nhận postback đơn từ sàn/network (verify chữ ký HMAC, idempotent) |
| Cron | `sync-affiliate-orders` (15–30 phút) | MVP | Kéo conversion mới & cập nhật `platform_status` |
| Cron | `release-cashback` (1 giờ) | MVP | Tìm đơn `APPROVED` có `release_at <= NOW()` → cộng ví + cộng F1 + cập nhật Task |
| Cron | `fraud-detection` (mỗi ngày) | P1 | Quét self-referral, trùng STK nhiều nick, bất thường điểm danh → tạo `fraud_alerts` |
| Cron | `cleanup-expired-tokens` (mỗi ngày) | P2 | Dọn refresh token, OTP, bot link token hết hạn |
| Dev Only | `POST /api/dev/simulate-order` | MVP | **Chỉ bật khi `AFFILIATE_MODE=mock`:** Giả lập đơn hàng đổ về & chuyển trạng thái để test luồng tiền |

---

## 3. Payload mẫu cho các API trọng tâm

### `POST /api/links/convert`
```json
// Request
{ "url": "https://s.shopee.vn/7fH9abc123" }

// Response 200
{
  "success": true,
  "data": {
    "linkId": "9f8c2a1b-...",
    "platform": "shopee",
    "shortUrl": "https://app.example.com/r/x9K2mPq",
    "affiliateUrl": "https://s.shopee.vn/...",
    "product": {
      "name": "Áo thun cotton dáng rộng",
      "image": "https://...",
      "price": 200000
    },
    "estimatedCashbackRate": 7.5,
    "estimatedCashbackAmount": 15000
  }
}
```

### `POST /api/withdrawals`
- **Headers:** `Authorization: Bearer <token>`, `Idempotency-Key: <uuid-v4>`
```json
// Request
{
  "amount": 50000,
  "bankCode": "VCB",
  "accountNumber": "0123456789",
  "accountHolder": "NGUYEN VAN A",
  "saveBankAccount": true
}

// Response 201
{
  "success": true,
  "data": {
    "id": "b7c1d2e3-...",
    "amount": 50000,
    "fee": 0,
    "status": "PENDING",
    "createdAt": "2026-12-20T03:00:00.000Z"
  }
}
```
