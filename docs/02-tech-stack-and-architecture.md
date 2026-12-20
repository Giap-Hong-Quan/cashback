# 02. Tech Stack & Kiến trúc Hệ thống

> Stack dưới đây được chọn theo tiêu chí **dễ vibe coding nhất, ít lệch kiểu dữ liệu giữa FE–BE, chạy mượt trên Windows**, và dễ mở rộng khi có traffic thật. Bạn có thể đổi Backend sang Spring Boot / Express nếu quen hơn.

## 1. Tech Stack đề xuất (Mặc định)

| Tầng | Công nghệ | Lý do chọn khi vibe coding |
|---|---|---|
| **Quản lý Monorepo** | `pnpm` Workspaces | Chia sẻ Zod schemas, types và hằng số lỗi giữa FE & BE trong `packages/shared`. |
| **Frontend** | **Next.js 15 (App Router)** + TypeScript + **Tailwind CSS** + **shadcn/ui** + Lucide Icons | AI sinh code React/Next/shadcn cực chuẩn; có sẵn SSR/SEO cho trang chủ & trang hướng dẫn. |
| **State / Fetching** | **TanStack Query (React Query)** + React Hook Form + Zod | Tách bạch server-state, tự động invalidate cache sau khi rút tiền/điểm danh/claim task. |
| **Backend API** | **NestJS** (TypeScript) *hoặc* **Fastify** | NestJS chia module rất rõ (`auth`, `wallet`, `orders`, `admin`...), gần tư duy Spring Boot; AI ít viết code lộn xộn. |
| **Database & ORM** | **PostgreSQL 16** + **Prisma ORM** | Postgres hỗ trợ `BIGINT`, Transaction, Row Lock (`FOR UPDATE`) chuẩn cho ví tiền; Prisma schema đọc cực dễ. |
| **Queue & Cronjob** | **Redis** + **BullMQ** (kèm `@nestjs/schedule`) | Chạy cron sync đơn hàng, giải ngân cashback, rate-limit và retry webhook an toàn. |
| **File Storage** | Local (dev) / **Cloudflare R2** hoặc S3 (prod) | Lưu ảnh chứng từ khiếu nại đơn hàng & avatar với chi phí thấp. |
| **Dev Infra** | **Docker Compose** (Postgres + Redis + Mailpit) | Bật toàn bộ môi trường local chỉ bằng 1 lệnh `docker compose up -d`. |

---

## 2. Cấu trúc thư mục Monorepo

```text
hoantien/
├── AGENTS.md
├── .env.example
├── docker-compose.yml            # Postgres + Redis + Mailpit (xem email OTP local)
├── pnpm-workspace.yaml
├── docs/                         # Bộ tài liệu đặc tả (01 -> 06)
├── packages/
│   └── shared/                   # Dùng chung FE & BE
│       └── src/
│           ├── enums.ts          # OrderStatus, WithdrawalStatus, ErrorCode...
│           ├── schemas/          # Zod validation schemas (auth, withdraw, link...)
│           └── types/            # API Response envelope & DTO types
├── apps/
│   ├── api/                      # Backend API + Cron Workers + Telegram Webhook
│   │   ├── prisma/
│   │   │   ├── schema.prisma
│   │   │   └── seed.ts           # Seed Admin, User mẫu, 4 sàn, ngân hàng VN, nhiệm vụ
│   │   └── src/
│   │       ├── common/           # Guards, Interceptors, ErrorFilter, Idempotency
│   │       ├── modules/
│   │       │   ├── auth/
│   │       │   ├── users/
│   │       │   ├── platforms/
│   │       │   ├── links/        # Link preview, convert, shortlink /r/:code
│   │       │   ├── affiliate/    # Provider Interface + MockProvider + Shopee/TikTok/Lazada
│   │       │   ├── orders/
│   │       │   ├── wallet/       # WalletService (Ledger + Transaction Lock)
│   │       │   ├── withdrawals/
│   │       │   ├── referrals/
│   │       │   ├── checkin/
│   │       │   ├── tasks/
│   │       │   ├── giftcodes/
│   │       │   ├── telegram/
│   │       │   ├── notifications/
│   │       │   ├── support/
│   │       │   ├── uploads/
│   │       │   └── admin/
│   │       └── jobs/             # Cron: sync-orders, release-cashback, fraud-check, cleanup
│   └── web/                      # Frontend Next.js (User App + Admin Portal)
│       └── src/
│           ├── app/
│           │   ├── (public)/     # Trang chủ dán link, Login/Register, Hướng dẫn
│           │   ├── (dashboard)/  # Ví, Đơn hàng, Rút tiền, Điểm danh, Bot, Referral...
│           │   └── (admin)/      # Admin Panel (/admin/*)
│           ├── components/       # UI primitives (shadcn) + Feature components
│           └── lib/              # API client, formatVND, auth helpers
```

---

## 3. Kiến trúc Adapter cho Sàn TMĐT (Chìa khóa để vibe không bị kẹt)

Khi mới phát triển, bạn thường **chưa có API Key duyệt chính thức** từ Shopee/TikTok/Lazada. Vì vậy, mọi thao tác với sàn phải đi qua 1 interface thống nhất:

```ts
export interface AffiliateProvider {
  platform: 'shopee' | 'shopee_food' | 'tiktok_shop' | 'lazada';

  // Phân tích link sản phẩm (hỗ trợ shortlink đã qua whitelist)
  resolveAndInspect(url: string): Promise<ProductInspectResult>;

  // Tạo link affiliate có gắn sub_id = userId
  generateAffiliateLink(input: {
    originalUrl: string;
    userId: string;
    linkId: string;
  }): Promise<{ affiliateUrl: string; estimatedRate: number }>;

  // Kéo danh sách đơn chuyển đổi theo khoảng thời gian
  fetchConversions(from: Date, to: Date): Promise<ExternalOrderDTO[]>;
}
```

- Khi `AFFILIATE_MODE=mock`: hệ thống dùng **`MockAffiliateProvider`**, tự sinh thông tin sản phẩm mẫu, tỷ lệ hoàn tiền 5–10%, và cung cấp thêm 1 nút/endpoint ở môi trường `dev` (`POST /api/dev/simulate-order`) để **giả lập đơn hàng Shopee đổ về** → test trọn vẹn luồng `pending → approved → credited → F1 5% → rút tiền`.
- Khi lên production: chỉ cần viết class `ShopeeAffiliateProvider` / `AccessTradeProvider` implement đúng interface trên mà **không phải sửa bất kỳ dòng code nào ở Order/Wallet/Frontend**.

---

## 4. Kiến trúc An toàn Tài chính & Bảo mật

1. **Xử lý số dư an toàn (Chống Race Condition):**
   - Trong `WalletService.debit()` / `credit()`:
     1. Mở `prisma.$transaction`.
     2. Khóa hàng ví: `SELECT * FROM wallets WHERE user_id = $1 FOR UPDATE`.
     3. Kiểm tra `available_balance >= amount` (nếu trừ tiền).
     4. Cập nhật `wallets.available_balance` và ghi đồng thời 1 dòng vào `wallet_transactions` với `balance_before`, `balance_after`, `ref_type`, `ref_id`.
2. **Idempotency khi rút tiền:**
   - Frontend sinh UUID gửi qua header `Idempotency-Key`.
   - Backend lưu khóa theo `(user_id, idempotency_key)` trong bảng `idempotency_keys` (hoặc cột unique trên `withdrawals`). Nếu mạng lag user bấm 2 lần, server trả lại kết quả lần 1, không trừ tiền 2 lần.
3. **Chống SSRF khi giải mã link rút gọn:**
   - Không mở API `/links/resolve` ra ngoài.
   - Hàm `resolveShortUrl()` nội bộ chỉ cho phép `https://`, chặn toàn bộ IP private (`127.0.0.1`, `10.x`, `169.254.x`, `192.168.x`), giới hạn tối đa 5 hop redirect và kiểm tra **domain whitelist** (`shopee.vn`, `s.shopee.vn`, `shope.ee`, `tiktok.com`, `vt.tiktok.com`, `lazada.vn`, `s.lazada.vn`).
4. **Xác thực & Phân quyền:**
   - Access Token (JWT, 15 phút) + Refresh Token (lưu hash trong DB, xoay vòng khi refresh, hỗ trợ thu hồi khi logout).
   - RBAC đơn giản với 2 role: `USER` và `ADMIN` (có thể mở rộng `STAFF_FINANCE`, `STAFF_SUPPORT` sau).
