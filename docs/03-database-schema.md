# 03. Thiết kế Cơ sở Dữ liệu (Database Schema — PostgreSQL)

> Quy ước chung:
> - Khóa chính: `UUID` (tạo bằng `gen_random_uuid()` hoặc `uuidv7`) trừ bảng cấu hình dùng `VARCHAR`.
> - Tiền tệ: `BIGINT` (đơn vị: VNĐ, số nguyên dương hoặc âm ở cột `amount` của ledger).
> - Thời gian: `TIMESTAMPTZ` (lưu UTC, quy đổi sang `Asia/Ho_Chi_Minh` khi tính ngày điểm danh).

---

## 1. Nhóm Tài khoản & Xác thực

### `users`
| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | UUID | PK | |
| `email` | VARCHAR(255) | UNIQUE, NOT NULL | |
| `phone` | VARCHAR(20) | UNIQUE, NULL | |
| `password_hash` | VARCHAR(255) | NULL | Null nếu đăng ký bằng Google OAuth |
| `google_id` | VARCHAR(100) | UNIQUE, NULL | |
| `full_name` | VARCHAR(120) | NOT NULL | |
| `avatar_url` | TEXT | NULL | |
| `role` | VARCHAR(20) | NOT NULL, DEFAULT `'USER'` | `USER`, `ADMIN` |
| `status` | VARCHAR(20) | NOT NULL, DEFAULT `'ACTIVE'` | `ACTIVE`, `BANNED`, `SUSPENDED` |
| `email_verified_at` | TIMESTAMPTZ | NULL | |
| `ref_code` | VARCHAR(20) | UNIQUE, NOT NULL | Mã giới thiệu của user (VD: `REF8X2K9P`) |
| `referred_by_id` | UUID | FK → `users.id`, NULL | Người giới thiệu F0 |
| `withdraw_pin_hash` | VARCHAR(255) | NULL | PIN rút tiền (P1) |
| `created_at` / `updated_at` | TIMESTAMPTZ | NOT NULL | |

### `refresh_tokens`
- `id (UUID PK)`, `user_id (FK → users)`, `token_hash (UNIQUE)`, `user_agent`, `ip_address`, `expires_at`, `revoked_at`, `created_at`.

### `verification_tokens`
- `id (UUID PK)`, `user_id (FK → users)`, `type` (`EMAIL_VERIFY`, `RESET_PASSWORD`, `WITHDRAW_OTP`), `token_hash`, `expires_at`, `used_at`, `created_at`.

---

## 2. Nhóm Sàn TMĐT, Link & Sản phẩm đã lưu

### `platforms`
| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | VARCHAR(32) | PK | `shopee`, `shopee_food`, `tiktok_shop`, `lazada` |
| `name` | VARCHAR(80) | NOT NULL | Tên hiển thị |
| `logo_url` | TEXT | NULL | |
| `is_active` | BOOLEAN | DEFAULT `true` | Bật/tắt khi bảo trì |
| `max_cashback_rate` | NUMERIC(5,2) | NOT NULL | Tỷ lệ hoàn tối đa hiển thị (VD: `12.50`%) |
| `user_share_ratio` | NUMERIC(5,2) | NOT NULL | % hoa hồng sàn chia lại cho user (VD: `70.00`%) |
| `hold_days` | INT | DEFAULT `7` | Số ngày chờ sau giao hàng thành công |
| `allowed_domains` | JSONB | NOT NULL | Whitelist domain cho phép resolve/convert |
| `updated_at` | TIMESTAMPTZ | NOT NULL | |

### `converted_links`
| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | UUID | PK | |
| `user_id` | UUID | FK → `users.id`, NOT NULL | |
| `platform_id` | VARCHAR(32) | FK → `platforms.id`, NOT NULL | |
| `short_code` | VARCHAR(16) | UNIQUE, NOT NULL | Dùng cho `/r/:code` |
| `original_url` | TEXT | NOT NULL | URL gốc sau khi resolve |
| `affiliate_url` | TEXT | NOT NULL | Link affiliate có gắn `sub_id` |
| `product_name` | TEXT | NULL | |
| `product_image` | TEXT | NULL | |
| `product_price` | BIGINT | NULL | |
| `estimated_cashback_rate` | NUMERIC(5,2) | NULL | |
| `estimated_cashback_amount` | BIGINT | NULL | |
| `source` | VARCHAR(20) | DEFAULT `'WEB'` | `WEB`, `TELEGRAM_BOT` |
| `click_count` | INT | DEFAULT `0` | |
| `created_at` | TIMESTAMPTZ | NOT NULL | Index `(user_id, created_at DESC)` |

### `saved_products`
- `id (UUID PK)`, `user_id (FK → users)`, `platform_id (FK → platforms)`, `original_url (TEXT)`, `product_external_id (VARCHAR)`, `product_name`, `product_image`, `product_price (BIGINT)`, `estimated_cashback_rate`, `estimated_cashback_amount`, `created_at`.
- Constraint: `UNIQUE(user_id, platform_id, product_external_id)` để tránh lưu trùng 1 sản phẩm.

---

## 3. Nhóm Đơn hàng & Hoàn tiền

### `orders`
| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | UUID | PK | |
| `user_id` | UUID | FK → `users.id`, NOT NULL | Map từ `sub_id` của sàn |
| `platform_id` | VARCHAR(32) | FK → `platforms.id`, NOT NULL | |
| `converted_link_id` | UUID | FK → `converted_links.id`, NULL | Map từ `sub_id2` nếu có |
| `external_order_id` | VARCHAR(120) | NOT NULL | Mã đơn trên sàn |
| `product_summary` | TEXT | NULL | Tên SP đại diện / số lượng SP |
| `order_amount` | BIGINT | NOT NULL | Giá trị đơn hàng |
| `platform_commission` | BIGINT | NOT NULL | Tổng hoa hồng nền tảng nhận từ sàn |
| `cashback_amount` | BIGINT | NOT NULL | Số tiền hoàn chia cho user |
| `platform_status` | VARCHAR(20) | NOT NULL | `PENDING`, `COMPLETED`, `CANCELLED`, `RETURNED` |
| `cashback_status` | VARCHAR(20) | NOT NULL | `PENDING`, `APPROVED`, `CREDITED`, `REJECTED` |
| `ordered_at` | TIMESTAMPTZ | NOT NULL | Thời điểm đặt hàng trên sàn |
| `completed_at` | TIMESTAMPTZ | NULL | Thời điểm giao thành công |
| `release_at` | TIMESTAMPTZ | NULL | Ngày dự kiến cộng ví (`completed_at + hold_days`) |
| `credited_at` | TIMESTAMPTZ | NULL | Thời điểm thực tế cộng ví |
| `reject_reason` | TEXT | NULL | |
| `raw_payload` | JSONB | NULL | Dữ liệu thô từ sàn để đối soát khi khiếu nại |
| `created_at` / `updated_at` | TIMESTAMPTZ | NOT NULL | |

- **Constraints & Indexes:**
  - `UNIQUE(platform_id, external_order_id)` — chống đồng bộ trùng đơn.
  - `INDEX(user_id, ordered_at DESC)`
  - `INDEX(cashback_status, release_at)` — tối ưu cho cron `release-cashback`.

---

## 4. Nhóm Ví, Sổ cái (Ledger) & Rút tiền

### `wallets`
| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `user_id` | UUID | PK, FK → `users.id` | Quan hệ 1-1 với user |
| `available_balance` | BIGINT | NOT NULL, DEFAULT `0`, CHECK `>= 0` | Số dư khả dụng rút được |
| `pending_balance` | BIGINT | NOT NULL, DEFAULT `0`, CHECK `>= 0` | Tổng chờ duyệt (cache hoặc tính từ `orders` + `referrals`) |
| `total_earned` | BIGINT | NOT NULL, DEFAULT `0` | Tổng tiền đã từng nhận |
| `total_withdrawn` | BIGINT | NOT NULL, DEFAULT `0` | Tổng đã giải ngân thành công |
| `updated_at` | TIMESTAMPTZ | NOT NULL | |

### `wallet_transactions` *(Append-only — cấm UPDATE/DELETE)*
| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | UUID | PK | |
| `user_id` | UUID | FK → `users.id`, NOT NULL | |
| `type` | VARCHAR(32) | NOT NULL | `CASHBACK_CREDIT`, `REFERRAL_COMMISSION`, `CHECKIN_REWARD`, `TASK_REWARD`, `GIFTCODE_REWARD`, `WITHDRAWAL_HOLD`, `WITHDRAWAL_REFUND`, `ADMIN_ADJUST` |
| `amount` | BIGINT | NOT NULL | Số dương (cộng) hoặc số âm (trừ) |
| `balance_before` | BIGINT | NOT NULL | Số dư khả dụng trước GD |
| `balance_after` | BIGINT | NOT NULL | Số dư khả dụng sau GD (`= balance_before + amount`) |
| `ref_type` | VARCHAR(32) | NULL | `ORDER`, `WITHDRAWAL`, `REFERRAL`, `TASK`, `GIFTCODE`, `CHECKIN`, `ADMIN` |
| `ref_id` | VARCHAR(64) | NULL | ID bản ghi liên quan |
| `description` | TEXT | NOT NULL | Mô tả hiển thị cho user |
| `created_at` | TIMESTAMPTZ | NOT NULL | Index `(user_id, created_at DESC)` |

### `banks` & `user_bank_accounts`
- `banks`: `code (VARCHAR PK, VD: VCB, TCB, MB)`, `name`, `short_name`, `bin (VARCHAR)`, `logo_url`, `is_active`.
- `user_bank_accounts`: `id (UUID PK)`, `user_id (FK)`, `bank_code (FK → banks)`, `account_number`, `account_holder` (UPPERCASE không dấu), `is_default (BOOLEAN)`, `created_at`.

### `withdrawals`
| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | UUID | PK | |
| `user_id` | UUID | FK → `users.id`, NOT NULL | |
| `idempotency_key` | VARCHAR(64) | NOT NULL | Chống tạo lệnh trùng |
| `amount` | BIGINT | NOT NULL, CHECK `> 0` | Số tiền rút |
| `fee` | BIGINT | NOT NULL, DEFAULT `0` | |
| `bank_code` | VARCHAR(20) | NOT NULL | Snapshot tại thời điểm tạo lệnh |
| `bank_name` | VARCHAR(120) | NOT NULL | Snapshot |
| `account_number` | VARCHAR(40) | NOT NULL | Snapshot |
| `account_holder` | VARCHAR(120) | NOT NULL | Snapshot |
| `status` | VARCHAR(20) | NOT NULL, DEFAULT `'PENDING'` | `PENDING`, `APPROVED`, `PAID`, `REJECTED`, `CANCELLED` |
| `reject_reason` | TEXT | NULL | |
| `admin_note` | TEXT | NULL | |
| `processed_by` | UUID | FK → `users.id`, NULL | Admin xử lý |
| `approved_at` / `paid_at` / `rejected_at` | TIMESTAMPTZ | NULL | |
| `created_at` / `updated_at` | TIMESTAMPTZ | NOT NULL | |

- **Constraint:** `UNIQUE(user_id, idempotency_key)`.

---

## 5. Nhóm Referral, Gamification & Bot Telegram

### `referral_clicks`
- `id (UUID PK)`, `referrer_id (FK → users)`, `ip_hash`, `user_agent_hash`, `created_at`. Index `(referrer_id, created_at)`.

### `referral_commissions`
- `id (UUID PK)`, `referrer_id (FK → users)`, `referee_id (FK → users)`, `order_id (FK → orders, UNIQUE)`, `level (INT DEFAULT 1)`, `rate (NUMERIC 5,2)`, `amount (BIGINT)`, `status` (`PENDING`, `CREDITED`, `REJECTED`), `credited_at`, `created_at`.

### `daily_checkins`
- `id (UUID PK)`, `user_id (FK → users)`, `checkin_date (DATE, theo UTC+7)`, `streak_day (INT, 1..7)`, `reward_amount (BIGINT)`, `created_at`.
- **Constraint:** `UNIQUE(user_id, checkin_date)` — chống điểm danh trùng tuyệt đối.

### `tasks` & `user_tasks`
- `tasks`: `id (UUID PK)`, `code (UNIQUE, VD: COMPLETE_PROFILE, FIRST_CASHBACK_ORDER)`, `title`, `description`, `frequency` (`ONCE`, `DAILY`, `WEEKLY`), `target_count (INT)`, `reward_amount (BIGINT)`, `action_url`, `is_active`, `sort_order`.
- `user_tasks`: `id (UUID PK)`, `user_id (FK)`, `task_id (FK)`, `period_key (VARCHAR, VD: 'ONCE' hoặc '2026-12-20')`, `progress (INT DEFAULT 0)`, `status` (`IN_PROGRESS`, `CLAIMABLE`, `CLAIMED`), `claimed_at`, `updated_at`.
- **Constraint:** `UNIQUE(user_id, task_id, period_key)`.

### `giftcodes` & `giftcode_redemptions`
- `giftcodes`: `id (UUID PK)`, `code (VARCHAR UNIQUE, luôn lưu UPPERCASE)`, `reward_amount (BIGINT)`, `max_uses (INT)`, `used_count (INT DEFAULT 0)`, `min_order_count (INT DEFAULT 0)`, `starts_at`, `expires_at`, `is_active`, `created_by (FK)`.
- `giftcode_redemptions`: `id (UUID PK)`, `giftcode_id (FK)`, `user_id (FK)`, `reward_amount (BIGINT)`, `redeemed_at`.
- **Constraint:** `UNIQUE(giftcode_id, user_id)`.

### `telegram_links` & `telegram_link_tokens`
- `telegram_links`: `id (UUID PK)`, `user_id (UNIQUE FK)`, `telegram_chat_id (BIGINT UNIQUE)`, `telegram_username`, `linked_at`.
- `telegram_link_tokens`: `id (UUID PK)`, `user_id (FK)`, `token_hash (UNIQUE)`, `expires_at` (TTL 10 phút), `used_at`, `created_at`.

---

## 6. Nhóm Thông báo, Hỗ trợ, Chống gian lận & Hệ thống

- `notifications`: `id`, `user_id`, `type`, `title`, `body`, `data (JSONB)`, `read_at`, `created_at`.
- `support_tickets`: `id`, `ticket_code (UNIQUE)`, `user_id`, `category` (`MISSING_ORDER`, `WITHDRAWAL`, `ACCOUNT`, `OTHER`), `subject`, `order_external_id (NULL)`, `platform_id (NULL)`, `status` (`OPEN`, `IN_PROGRESS`, `WAITING_USER`, `RESOLVED`, `CLOSED`), `assigned_admin_id`, `created_at`, `updated_at`.
- `support_ticket_messages`: `id`, `ticket_id (FK)`, `sender_id (FK)`, `sender_role` (`USER`, `ADMIN`), `message (TEXT)`, `attachments (JSONB — mảng URL ảnh)`, `created_at`.
- `fraud_alerts`: `id`, `user_id`, `rule_code` (`SELF_REFERRAL`, `MULTI_ACCOUNT_BANK`, `CHECKIN_ABUSE`, `FAKE_ORDER`), `severity` (`LOW`, `MEDIUM`, `HIGH`), `evidence (JSONB)`, `status` (`OPEN`, `DISMISSED`, `CONFIRMED_BAN`), `reviewed_by`, `created_at`.
- `system_settings`: `key (VARCHAR PK)`, `value (JSONB)`, `is_public (BOOLEAN)`, `description`, `updated_by`, `updated_at`.
- `admin_audit_logs`: `id`, `admin_id`, `action`, `target_type`, `target_id`, `before_data (JSONB)`, `after_data (JSONB)`, `reason`, `ip_address`, `created_at`.
