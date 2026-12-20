# 05. Lộ trình Phát triển theo Milestone (Vibe Roadmap)

> **Nguyên tắc vibe coding:** Mỗi phiên chỉ tập trung làm trọn vẹn **1 Milestone** (hoặc 1 nửa Milestone). Không chuyển sang Milestone tiếp theo khi chưa đạt tiêu chí **Definition of Done (DoD)** của bước hiện tại.

---

## Milestone 0 — Khởi tạo Hạ tầng & Khung Monorepo
- [ ] Khởi tạo `pnpm` workspace: `apps/web` (Next.js + Tailwind + shadcn/ui), `apps/api` (NestJS + Prisma), `packages/shared` (Zod + Types).
- [ ] Tạo `docker-compose.yml` chạy PostgreSQL 16 + Redis 7 + Mailpit.
- [ ] Viết đầy đủ `schema.prisma` theo `docs/03-database-schema.md` và chạy migration đầu tiên.
- [ ] Viết `prisma/seed.ts`: tạo sẵn 1 Admin, 2 User mẫu (`F0` và `F1`), 4 sàn (`shopee`, `shopee_food`, `tiktok_shop`, `lazada`), danh sách ngân hàng VN, `system_settings` mặc định và 2 nhiệm vụ cơ bản.
- [ ] Dựng sẵn Response Envelope, Global Exception Filter, Health check (`GET /api/health`) và `GET /api/config/public`.

**DoD:** `docker compose up -d`, migrate + seed thành công, mở web tại `localhost:3000` gọi được `/api/health` trả `200 OK`.

---

## Milestone 1 — Auth, Tài khoản & Layout khung
- [ ] Backend: `register` (nhận `refCode`, tạo `wallet` tự động), `login`, `refresh`, `logout`, `forgot-password`, `reset-password`, `users/me`, đổi mật khẩu.
- [ ] Frontend: Trang Đăng nhập / Đăng ký (tự bắt `?ref=` lưu cookie/localStorage), Quên mật khẩu, Layout Dashboard (Sidebar + Topbar + Mobile drawer) theo `docs/06-ui-design-system.md`, Trang Thiết lập tài khoản.

**DoD:** Đăng ký được tài khoản mới có mã giới thiệu, đăng nhập/đăng xuất hoạt động, refresh token tự động, cập nhật hồ sơ thành công.

---

## Milestone 2 — Core Cashback: Dán Link, Mock Affiliate & Đồng bộ Đơn hàng
- [ ] Backend:
  - Xây dựng `AffiliateProviderInterface` + `MockAffiliateProvider` + `resolveShortUrl` (có domain whitelist chống SSRF).
  - API: `GET /api/platforms`, `POST /api/links/preview`, `POST /api/links/convert`, `GET /r/:code`.
  - API: `GET /api/orders`, `GET /api/orders/:id`, `POST /api/webhooks/affiliate/:platform`.
  - Cron: `sync-affiliate-orders` và `release-cashback`.
  - Dev helper: `POST /api/dev/simulate-order` (tạo đơn giả lập ở trạng thái `PENDING` → `COMPLETED` → trigger `release-cashback`).
- [ ] Frontend:
  - Trang chủ với Hero dán link (khách chưa login xem được preview hoàn tiền, đã login nhận link mua + nút copy/mở ngay).
  - Trang Đơn hàng & Lịch sử hoàn tiền có bộ lọc trạng thái, sàn, ngày.

**DoD:** Dán link Shopee giả lập → tạo link affiliate → bấm `/r/:code` tăng click → giả lập đơn hàng đổ về (`PENDING`) → giả lập giao thành công + release → số dư ví tăng đúng số tiền và ghi sổ cái `wallet_transactions`.

---

## Milestone 3 — Ví (Ledger), Rút tiền & Admin Core
- [ ] Backend:
  - `WalletService` chuẩn Transaction + `SELECT ... FOR UPDATE` + viết unit test chống race condition (2 request rút cùng lúc không bị âm ví).
  - API User: `GET /api/wallet`, `GET /api/wallet/transactions`, `GET /api/banks`, `POST /api/withdrawals` (kèm `Idempotency-Key`), `GET /api/withdrawals`, `DELETE /api/withdrawals/:id`.
  - API Admin: quản lý `users` (xem, khóa/mở khóa), `orders` (xem, sync tay), `platforms`, `withdrawals` (duyệt, từ chối + hoàn ví, đánh dấu đã trả), `settings`, ghi `admin_audit_logs`.
- [ ] Frontend:
  - Trang Ví của tôi, Biến động số dư, Yêu cầu rút tiền.
  - Admin Portal (`/admin`): Quản lý User, Đơn hàng, Duyệt rút tiền, Cấu hình hệ thống & Sàn.

**DoD:** User tạo lệnh rút 20.000đ → số dư bị khóa ngay → Admin từ chối thì tiền hoàn về ví đúng 100%, Admin duyệt + mark-paid thì tổng giải ngân tăng và ledger khớp tuyệt đối.

---

## Milestone 4 — Tăng trưởng (P1): Referral F1, Bot Telegram, Thông báo & Lưu SP
- [ ] Tiếp thị liên kết F1: ghi nhận click, liên kết F1 khi đăng ký, tự động tính 5% hoa hồng F1 khi đơn F1 đổi trạng thái (`PENDING` → `CREDITED` / `REJECTED`), giao diện `/dashboard/referrals`.
- [ ] Sản phẩm đã lưu (`/dashboard/saved-products`) + Lưu STK ngân hàng (`/api/bank-accounts`).
- [ ] Bot Telegram: `GET /api/bot/status`, `POST /api/bot/link-token` (TTL 10 phút), `DELETE /api/bot/link`, `POST /api/webhooks/telegram` (nhận link → trả card hoàn tiền).
- [ ] Hệ thống thông báo (chuông thông báo + đánh dấu đã đọc), Upload file ảnh (`/api/uploads/presigned-url`), Google OAuth, Verify Email.
- [ ] Admin nâng cao: Dashboard thống kê, Export CSV + Batch Mark Paid rút tiền, Import CSV đơn hàng, Fraud Alerts, Audit Logs.

**DoD:** User F0 giới thiệu F1 → F1 có đơn được duyệt → F0 tự động nhận 5% vào ví + nhận thông báo; gửi link cho Telegram Bot trả về link gắn đúng `sub_id` của user.

---

## Milestone 5 — Giữ chân & CSKH (P2): Điểm danh, Nhiệm vụ, Giftcode & Ticket
- [ ] Điểm danh chuỗi 7 ngày (`/dashboard/checkin`) với khóa ngày theo múi giờ `UTC+7`.
- [ ] Nhiệm vụ nhận thưởng (`/dashboard/tasks`) + hook tự cập nhật tiến độ từ hồ sơ & đơn hàng đầu tiên + Admin CRUD nhiệm vụ.
- [ ] Giftcode (`/dashboard/giftcode`) + Admin CRUD & xem lịch sử đổi mã.
- [ ] Support Ticket / Khiếu nại thiếu đơn có đính kèm ảnh chụp màn hình cho cả User và Admin + Broadcast thông báo.

**DoD:** Toàn bộ tính năng P2 chạy ổn định, không thể điểm danh trùng / đổi giftcode trùng / claim task 2 lần khi bấm liên tục.

---

## Milestone 6 — Tích hợp Sàn Thật & Production Hardening
- [ ] Implement `ShopeeAffiliateProvider` / `AccessTradeProvider` / `TikTokProvider` / `LazadaProvider` thay cho `MockAffiliateProvider`.
- [ ] Bật rate-limiting Redis, cấu hình HTTPS, CORS chặt, Cloudflare R2, SMTP thật, backup Postgres tự động và monitoring logs.
