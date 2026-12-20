# AGENTS.md — Quy tắc phát triển dự án Cashback Platform

> File này là kim chỉ nam bắt buộc cho mọi phiên vibe coding. Luôn đọc các tài liệu liên quan trong `docs/` trước khi thiết kế hoặc chỉnh sửa bất kỳ module nào.

## 1. Tổng quan dự án
- **Mục tiêu:** Nền tảng hoàn tiền mua sắm (Cashback Affiliate) hỗ trợ Shopee, Shopee Food, TikTok Shop, Lazada; kết hợp ví nội bộ, rút tiền ngân hàng, giới thiệu F1, bot Telegram và gamification (điểm danh, nhiệm vụ, giftcode).
- **Tài liệu chuẩn (Source of Truth):**
  - Nghiệp vụ & trạng thái: `docs/01-prd-and-rules.md`
  - Stack & kiến trúc: `docs/02-tech-stack-and-architecture.md`
  - Cơ sở dữ liệu: `docs/03-database-schema.md`
  - Hợp đồng API: `docs/04-api-contract.md`
  - Lộ trình từng Milestone: `docs/05-roadmap.md`
  - Giao diện & Design System: `docs/06-ui-design-system.md`

## 2. Nguyên tắc kỹ thuật BẮT BUỘC (Non-Negotiable)
1. **Tiền tệ & Số dư (Ledger-First):**
   - Mọi số tiền lưu bằng **số nguyên VND (`BIGINT`)** — tuyệt đối không dùng `FLOAT` / `DOUBLE`.
   - **Cấm** cập nhật trực tiếp `wallets.available_balance` ở controller hay service tùy tiện. Mọi biến động số dư phải đi qua `WalletService` trong một **DB Transaction** kèm `SELECT ... FOR UPDATE` và **luôn ghi kèm 1 bản ghi bất biến vào `wallet_transactions`**.
   - Bảng `wallet_transactions` là **append-only** (chỉ `INSERT`, cấm `UPDATE`/`DELETE`).
2. **Chống xử lý trùng (Idempotency & Concurrency):**
   - Rút tiền (`POST /api/withdrawals`) bắt buộc hỗ trợ header `Idempotency-Key`.
   - Đồng bộ đơn hàng / Webhook affiliate phải idempotent theo `(platform, external_order_id)`.
   - Điểm danh, đổi giftcode, nhận thưởng nhiệm vụ phải có ràng buộc `UNIQUE` ở tầng Database (không chỉ check bằng `if` ở tầng code).
3. **Bảo mật:**
   - Không hardcode secret/token/API key trong source code; đọc qua biến môi trường (`.env`).
   - Không expose endpoint resolve URL tùy ý ra ngoài (tránh SSRF). Khi follow shortlink (`s.shopee.vn`, `vt.tiktok.com`...), bắt buộc kiểm tra **domain whitelist** ở mọi hop redirect.
   - Mọi thao tác nhạy cảm của Admin (khóa user, sửa số dư, duyệt/từ chối rút tiền, đổi cấu hình) đều phải ghi vào `admin_audit_logs`.
   - Token liên kết Telegram Bot phải là token một lần, TTL ngắn (10 phút), lưu dạng hash.
4. **Tính mô-đun cho Affiliate:**
   - Không gọi thẳng SDK/HTTP của Shopee/TikTok/Lazada trong business logic. Mọi tích hợp phải đi qua `AffiliateProviderInterface`, mặc định bật `MockAffiliateProvider` ở môi trường `development` để test end-to-end không phụ thuộc API thật.

## 3. Quy chuẩn Code & API
- Ngôn ngữ: **TypeScript strict mode** toàn dự án (cả Frontend, Backend và `packages/shared`).
- Validate toàn bộ input bằng **Zod** (hoặc `class-validator` nếu dùng NestJS) và trả response đúng format chuẩn trong `docs/04-api-contract.md`.
- Không gom nhiều Milestone trong một lượt thay đổi. Làm xong từng task trong `docs/05-roadmap.md`, kiểm tra chạy được rồi mới chuyển tiếp.

## 4. Kiểm tra trước khi báo xong
- Chạy typecheck / build (`pnpm typecheck` hoặc `pnpm build`) không có lỗi.
- Chạy unit/integration test cho các luồng liên quan đến tiền (`WalletService`, `WithdrawalService`, `OrderSyncService`).
- Nếu thay đổi schema DB hoặc API contract, cập nhật đồng bộ lại `docs/03-database-schema.md` hoặc `docs/04-api-contract.md`.
