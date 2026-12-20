# 06. Hệ thống Giao diện (UI Design System)

> Mục tiêu: Xây dựng nhận diện riêng theo phong cách **Fintech tối giản, minh bạch, đáng tin cậy** — **khác biệt rõ rệt** so với tông cam rực của `hoantienms.com` hay Shopee, giúp người dùng cảm giác an tâm khi để tiền và rút tiền.

---

## 1. Bảng màu (Color Tokens — Emerald & Slate Fintech)

| Vai trò | Light Mode | Dark Mode | Sử dụng cho |
|---|---|---|---|
| **Primary (Brand)** | `#059669` (Emerald 600) | `#10B981` (Emerald 500) | Nút CTA chính (*Lấy link hoàn tiền*, *Rút tiền*), active menu, tiền hoàn nhận được |
| **Primary Hover** | `#047857` (Emerald 700) | `#34D399` (Emerald 400) | Trạng thái hover của CTA |
| **Accent** | `#0284C7` (Sky 600) | `#38BDF8` (Sky 400) | Liên kết phụ, Telegram Bot, badge thông tin |
| **Background** | `#F8FAFC` (Slate 50) | `#0B1120` (Deep Slate) | Nền toàn trang |
| **Surface / Card** | `#FFFFFF` | `#111827` (Gray 900) | Card, Sidebar, Bảng dữ liệu |
| **Border** | `#E2E8F0` (Slate 200) | `#1F2937` (Gray 800) | Viền card, bảng, input |
| **Text Primary** | `#0F172A` (Slate 900) | `#F8FAFC` (Slate 50) | Tiêu đề, số tiền chính |
| **Text Muted** | `#64748B` (Slate 500) | `#94A3B8` (Slate 400) | Mô tả phụ, timestamp |
| **Success** | `#16A34A` | `#22C55E` | Đơn đã duyệt, đã giải ngân, điểm danh xong |
| **Warning** | `#D97706` | `#F59E0B` | Đơn chờ duyệt, chờ xác nhận, cảnh báo chưa liên kết bot |
| **Danger** | `#DC2626` | `#EF4444` | Đơn hủy, từ chối rút tiền, khóa tài khoản |

*(Màu nhận diện từng sàn TMĐT chỉ dùng làm **pill/badge nhỏ** để phân biệt nhanh: Shopee `#EE4D2D`, TikTok `#111827`, Lazada `#0F146D`).*

---

## 2. Typography & Hiển thị Số tiền

- **Font chính:** `Be Vietnam Pro` hoặc `Plus Jakarta Sans` (hỗ trợ tiếng Việt có dấu cực đẹp, sắc nét).
- **Font số liệu (Số dư, tiền hoàn, mã đơn):** Bật `font-variant-numeric: tabular-nums` (Tailwind: `tabular-nums`) để các con số trong bảng và thẻ ví thẳng hàng tuyệt đối.
- **Định dạng tiền thống nhất:** Helper `formatVND(amount)` → luôn hiển thị dấu chấm phân tách hàng nghìn + `đ` (VD: `150.000đ`, `+15.000đ`, `-50.000đ`).

---

## 3. Hình khối, Khoảng cách & Component chuẩn (`shadcn/ui`)

- **Bo góc:** Card `rounded-2xl` (16px), Input & Button `rounded-xl` (12px), Badge `rounded-full`.
- **Đổ bóng:** Nhẹ và sạch (`shadow-sm` cho card trên nền `#F8FAFC`, không lạm dụng gradient gắt).
- **Thẻ số dư Ví (Wallet Card):** Thẻ tối màu tương phản cao (`bg-slate-900 text-white`) làm điểm nhấn thị giác ở trang Ví và Rút tiền, hiển thị rõ 3 chỉ số: *Khả dụng*, *Đang chờ duyệt*, *Đã giải ngân*.
- **Trạng thái bắt buộc có cho mọi trang dữ liệu:**
  1. `Skeleton loading` (không dùng spinner xoay trống trơn cho bảng).
  2. `Empty state` rõ ràng kèm nút CTA (VD: chưa có sản phẩm lưu → nút *Dán link ngay*).
  3. `Error state` có nút *Thử lại*.
  4. `Toast notification` phản hồi ngay khi copy link, lưu sản phẩm, điểm danh, gửi lệnh rút.

---

## 4. Bố cục (Layout) & Trải nghiệm Mobile-First

Vì **>70% người dùng mua Shopee/TikTok trên điện thoại**, giao diện ưu tiên Responsive mượt trên mobile:

1. **Trang công khai (`(public)`):**
   - Header gọn: Logo, hướng dẫn, nút *Đăng nhập* / *Đăng ký* (hoặc shortcut vào Ví nếu đã login).
   - **Hero tối giản & tập trung 1 hành động:** Ô dán link to, rõ, có nút **Dán nhanh (Paste)** + nút **Kiểm tra & Lấy link hoàn tiền**. Ngay bên dưới hiển thị **Card kết quả trực tiếp** (ảnh SP, giá, % hoàn, số tiền ước tính, nút *Mua ngay nhận hoàn tiền* + *Lưu để mua sau*).
2. **Khu vực thành viên (`(dashboard)`):**
   - **Desktop:** Sidebar trái cố định (`256px`) chia 3 nhóm (*Tài chính*, *Tiện ích*, *Tài khoản*) + Topbar gọn (chuyển nhanh chế độ Sáng/Tối, chuông thông báo, nút dán link nhanh).
   - **Mobile:** Ẩn sidebar thành Drawer + thanh **Bottom Navigation Bar** 5 mục hay dùng nhất: *Trang chủ (Dán link)*, *Đơn hàng*, *Ví / Rút tiền*, *Thưởng (Điểm danh/Nhiệm vụ)*, *Tài khoản*.
3. **Khu vực quản trị (`(admin)`):**
   - Bố cục mật độ thông tin cao hơn (Data Table với bộ lọc đa điều kiện, nút duyệt nhanh, modal nhập lý do khi khóa user / từ chối rút tiền).
