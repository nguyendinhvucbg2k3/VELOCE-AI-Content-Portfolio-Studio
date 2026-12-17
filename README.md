# VELOCE AI Content & Portfolio Studio

Hệ thống Web App hợp nhất cho thương hiệu cá nhân **VELOCE (Thạc Nguyễn Đình Vũ — 2D Graphic Designer)** chạy **Cloud Miễn Phí (0đ/tháng)**:
- **Facebook Fanpage Automation (`velocemedia.tndv`):** Tự động lên lịch 3 bài/tuần (Thứ 2 Portfolio Spotlight, Thứ 4 Design Insight, Thứ 6 BTS/Booking), viết caption song ngữ Việt–Anh, render ảnh `1080x1350` chuẩn Brand Veloce 2026 (0% lỗi dấu tiếng Việt), duyệt 1 chạm & tự động đăng qua **Meta Graph API**.
- **Behance 32-Project Unified Redesign (`TNDVVeloce`):** Tích hợp sẵn 32 dự án thực tế đã Audit, sắp xếp thứ tự Top 6 ghim đầu, quy về **1 Master Format Hybrid duy nhất** (Agency Swiss Grid + Dark Veloce 2026) gồm `00_Cover` (`1616x1264` không cắt chữ) + 5 module `1400px` + xuất file `.zip` kèm `Behance_SEO_Bilingual.md`.

---

## Hướng dẫn Deploy Cloud Miễn Phí (`0đ/tháng`)

### 1. Lấy Gemini API Key miễn phí (30 giây)
1. Truy cập `https://aistudio.google.com/apikey` bằng tài khoản Google của bạn.
2. Bấm **Create API Key** → copy khóa bắt đầu bằng `AIzaSy...` (Free Tier của `gemini-3.8-flash` hoàn toàn miễn phí).

### 2. Tạo Supabase Free (Database + Lưu ảnh public cho Facebook)
1. Đăng ký miễn phí tại `https://supabase.com` → tạo 1 project mới (chọn region Singapore).
2. Mở **SQL Editor** → dán toàn bộ nội dung file `supabase/schema.sql` → bấm **Run**.
3. Vào **Project Settings → API** lấy `Project URL` (`SUPABASE_URL`) và `service_role` key (`SUPABASE_SERVICE_KEY`).

### 3. Setup Meta Graph API để tự động đăng Fanpage (5 phút)
1. Vào `https://developers.facebook.com/apps` → **Create App** → chọn **Other → Business**.
2. Vào **App Settings → Basic** copy `App ID` và `App Secret`.
3. Mở `https://developers.facebook.com/tools/explorer`:
   - Chọn App vừa tạo ở góc phải.
   - Thêm các quyền: `pages_show_list`, `pages_read_engagement`, `pages_manage_posts`.
   - Bấm **Generate Access Token** → đăng nhập & chọn Fanpage **Veloce Med.** (`velocemedia.tndv`).
4. Mở tab **Cài đặt & Deploy 0đ** trong VELOCE AI Studio → dán `App ID`, `App Secret`, và `Short-Lived Token` vào công cụ **Đổi sang Page Token Vĩnh Viễn** → bấm chọn Page **Veloce Med.** → bấm **Lưu Cấu Hình** → bấm **Kiểm tra kết nối Fanpage**.

### 4. Deploy lên Render Free + Bật Cron GitHub Actions (0đ)
1. Tạo 1 repository riêng tư (Private) trên GitHub và đẩy toàn bộ thư mục `veloce-ai-studio` lên đó.
2. Vào `https://render.com` → **New → Blueprint** → chọn repo GitHub (Render tự đọc `render.yaml` & `Dockerfile`).
3. Điền các biến môi trường: `GEMINI_API_KEY`, `FB_PAGE_ID`, `FB_PAGE_ACCESS_TOKEN`, `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, `PUBLIC_BASE_URL` (URL `.onrender.com` sau khi tạo xong).
4. Trong GitHub Repo → **Settings → Secrets and variables → Actions** → thêm 2 Secrets:
   - `VELOCE_STUDIO_URL`: `https://<ten-app-cua-ban>.onrender.com`
   - `CRON_SECRET`: giá trị khớp với `CRON_SECRET` trên Render.

> **Lịch chạy tự động (GitHub Actions):**
> - **09:00 sáng Chủ Nhật (VN):** Tự tạo 3 bài tuần mới + render toàn bộ ảnh chờ bạn duyệt.
> - **19:30 Thứ 2, Thứ 4, Thứ 6 (VN):** Tự động đăng các bài bạn đã bấm **Duyệt** lên Fanpage.
