# 01. Tài liệu Yêu cầu Sản phẩm & Quy tắc Nghiệp vụ (PRD & Business Rules)

> **Lưu ý:** Các giá trị trong dấu `[...]` là mặc định tham khảo theo mô hình hoàn tiền phổ biến, bạn có thể chỉnh lại bất cứ lúc nào trước khi code.

## 1. Tầm nhìn & Phạm vi sản phẩm

- **Tên dự án (tạm):** `[HoanTienPro]` — Nền tảng hoàn tiền mua sắm trực tuyến (Cashback Affiliate).
- **Nền tảng TMĐT hỗ trợ:** Shopee, Shopee Food, TikTok Shop, Lazada (bật/tắt linh hoạt trong Admin).
- **Khác biệt định hướng so với web mẫu (`hoantienms.com`):**
  - Giao diện xây dựng mới theo phong cách **Fintech tối giản, rõ ràng số liệu** (xem `docs/06-ui-design-system.md`), không dùng màu cam/bố cục rập khuôn.
  - Cho phép **xem trước mức hoàn tiền không cần đăng nhập** (`/links/preview`) để tăng tỷ lệ chuyển đổi.
  - Bổ sung đầy đủ luồng **Khiếu nại thiếu đơn (Support Ticket)** có đính kèm ảnh chứng từ cho cả User và Admin.
  - Nâng cấp bảo mật liên kết Telegram Bot (token một lần, hạn 10 phút thay vì lộ API key cố định) và hỗ trợ **duyệt rút tiền theo lô**.

---

## 2. Phân kỳ phát hành (Phasing)

| Giai đoạn | Mục tiêu | Module chính |
|---|---|---|
| **MVP (Phase 1)** | Chạy thông suốt luồng kiếm tiền cốt lõi từ đầu đến cuối | Auth, User Profile, Link Preview/Convert + Redirect Tracking, Orders, Wallet (Ledger), Rút tiền + Admin duyệt rút tiền, Admin quản lý User/Order/Platform/Settings, Cron đồng bộ & giải ngân cashback. |
| **P1 (Phase 2)** | Vận hành ổn định & tăng trưởng người dùng | Google OAuth, Verify Email, Lưu sản phẩm, Lưu STK ngân hàng, Tiếp thị liên kết (F1), Bot Telegram, Thông báo, Export & Batch Mark Paid rút tiền, Fraud Alerts, Audit Log & Dashboard thống kê. |
| **P2 (Phase 3)** | Giữ chân (Retention) & Chăm sóc khách hàng | Điểm danh chuỗi 7 ngày, Nhiệm vụ nhận thưởng, Giftcode, Support Ticket (khiếu nại thiếu đơn + upload ảnh), Broadcast thông báo. |

---

## 3. Quy tắc nghiệp vụ cứng (Business Rules)

### 3.1. Chuyển đổi link & Ghi nhận hoàn tiền
- Người dùng dán link sản phẩm (link đầy đủ hoặc link rút gọn `s.shopee.vn`, `vt.tiktok.com`, `s.lazada.vn`...).
- Hệ thống follow redirect theo **whitelist domain**, lấy thông tin sản phẩm, tính `estimated_cashback = commission_from_platform * user_share_rate` (ví dụ chia lại **70%** hoa hồng sàn cho user, nền tảng giữ **30%**).
- Link trả ra là link rút gọn nội bộ (`/r/:code`) hoặc link affiliate trực tiếp có gắn `sub_id = user_id` (và `sub_id2 = link_id`).
- Thời gian chờ duyệt cashback: cấu hình trong Settings, mặc định **3–7 ngày** sau khi sàn xác nhận giao hàng thành công (để qua hạn trả hàng/hoàn tiền).

### 3.2. Ví & Rút tiền (Wallet & Payout)
- Mọi giao dịch tính bằng **VNĐ (số nguyên)**.
- Phân tách rõ 3 chỉ số trên ví:
  - `pending_balance`: Tổng tiền hoàn đang chờ duyệt (chỉ để hiển thị, **không rút được**).
  - `available_balance`: Số dư khả dụng (rút được).
  - `total_withdrawn`: Tổng số tiền đã giải ngân thành công.
- Quy định tạo lệnh rút tiền (đọc động từ `system_settings`):
  - Số tiền tối thiểu: **`20.000đ`**.
  - Bội số rút: **`1.000đ`** (không nhận tiền lẻ).
  - Phí rút: **`0đ`**.
  - Khi tạo lệnh rút: **trừ ngay** `available_balance` và ghi ledger `withdrawal_hold` để tránh rút trùng.
  - Nếu user tự hủy (khi còn `pending`) hoặc Admin từ chối (`rejected`): **hoàn lại** `available_balance` và ghi ledger `withdrawal_refund`.
  - Lịch xử lý mặc định: **Thứ 3 và Thứ 6 hàng tuần** (Admin duyệt thủ công / xuất file chuyển khoản theo lô).

### 3.3. Tiếp thị liên kết (Referral F1)
- Mỗi user có 1 mã giới thiệu duy nhất (`ref_code`, VD: `REF8X2K9P`).
- Chỉ áp dụng **1 tầng trực tiếp (F1)** để tránh rủi ro pháp lý mô hình đa cấp.
- Mức thưởng F1 mặc định: **`5%`** tính trên **tiền cashback thực nhận của F1** (lấy từ phần biên lợi nhuận của nền tảng, không trừ vào tiền của F1).
- Hoa hồng F1 **đi theo trạng thái đơn gốc**: đơn F1 ở `pending` → hoa hồng F1 ở `pending`; đơn F1 `approved` → cộng vào ví F0; đơn F1 `rejected/cancelled` → hủy hoa hồng F1.
- Cấm tự giới thiệu (self-referral: trùng IP/thiết bị/STK ngân hàng sẽ bị gắn cờ fraud).

### 3.4. Gamification (Điểm danh, Nhiệm vụ, Giftcode)
- **Điểm danh 7 ngày:** Ngày 1–6 nhận `+50đ`/ngày, Ngày 7 nhận `+300đ` (cấu hình được trong Settings). Bỏ lỡ 1 ngày reset streak về ngày 1. Tiền cộng thẳng ví khả dụng.
- **Nhiệm vụ:** Có 2 loại `once` (một lần) và `repeatable` (lặp lại). Chỉ cộng tiền khi user bấm **"Nhận thưởng" (`claim`)** sau khi đạt tiến độ 100%.
  - VD mặc định: *Hoàn thiện hồ sơ cá nhân* (`+150đ`), *Đơn hàng cashback được duyệt đầu tiên* (`+150đ`).
- **Giftcode:** Không phân biệt hoa/thường (`UPPERCASE` khi kiểm tra). Kiểm tra đủ 4 điều kiện: còn kích hoạt, trong hạn sử dụng, chưa hết tổng lượt dùng, user chưa từng đổi mã này. Cộng thẳng ví khả dụng.

---

## 4. Vòng đời trạng thái (State Machines)

### 4.1. Đơn hàng (`orders`) — Tách rõ 2 trạng thái
- **`platform_status`** (từ sàn TMĐT):
  `pending` → `completed` | `cancelled` | `returned`
- **`cashback_status`** (của hệ thống):
  `pending` → `approved` (đủ điều kiện, chờ release) → `credited` (đã cộng vào ví khả dụng)
  `pending` / `approved` → `rejected` (đơn bị hủy/hoàn trả hoặc phát hiện gian lận)

### 4.2. Yêu cầu rút tiền (`withdrawals`)
```text
pending ──► cancelled (User tự hủy → hoàn ví)
   │
   ├──► rejected (Admin từ chối + ghi lý do → hoàn ví)
   │
   └──► approved (Admin duyệt vào lô chi trả) ──► paid (Đã chuyển khoản xong)
                                              └──► rejected (Lỗi STK ngân hàng → hoàn ví)
```

### 4.3. Nhiệm vụ (`user_tasks`)
```text
in_progress ──► claimable (đạt 100% tiến độ) ──► claimed (đã cộng ví)
```

### 4.4. Khiếu nại / Hỗ trợ (`support_tickets`)
```text
open ──► in_progress ──► waiting_user ──► resolved ──► closed
```
