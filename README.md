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

> **Lịch chạy tự động (GitHub Actions — Lịch A 0đ/tháng):**
> - **18:00 hằng ngày (VN):** Hybrid Worker (`veloce-v4-daily-3d-automation.yml`) tự động render cả **Video 3D Clay/Chibi Cute** (`Remotion + Three.js` + `edge-tts`) lẫn **Carousel `image-pro-max` PNG + PDF Swipe Carousel** (qua `check.py` kiểm lỗi dấu tiếng Việt) và đẩy lên Supabase Storage.
> - **19:30 hằng ngày (VN):** Tự động đăng đúng **1 bài/ngày** lên **Facebook Fanpage** (T2/T4/T6/CN: Video 3D Cute • T3/T5/T7: Carousel nhiều ảnh `image-pro-max`).
> - **08:30 sáng hôm sau (VN):** Tự động đăng bản **Song ngữ Anh–Việt** (Tiếng Anh đứng trước) lên **LinkedIn cá nhân** (Native Video MP4 hoặc **PDF Swipe Carousel**).
> - **09:00 sáng Chủ Nhật (VN):** Bé **Kaizen** tự động đọc số liệu & bình luận thật trên Fanpage, tổng hợp Hỏi/Khen/Chê và nhân bản **x3 biến thể mới** từ bài tương tác cao nhất tuần.

---

## Nâng cấp VELOCE AI Studio v4 (FB + LinkedIn • Video 3D Cute + `image-pro-max` PDF)
- **Phòng làm việc 5 Bé AI 3D Clay/Chibi (`video-studio/`):** Render video `1080×1920` 100% 3D hoạt hình dễ thương (`Chủ đề`, `Hook`, `Kịch bản`, `Edit`, `Kaizen` + `Sếp VELOCE`), hỗ trợ **âm thanh kép** (bật/tắt giọng đọc AI `edge-tts` tiếng Việt theo từng tập).
- **Nâng cấp hình ảnh & PDF Carousel với `image-pro-max` (`tools/image-pro-max/` + `brand/`):** 23 style đồ họa chuẩn nhận diện VELOCE, tự kiểm lỗi (`check.py`) và tự động gộp thành **1 file PDF nhiều trang** cho LinkedIn Swipe Carousel.
- **Kết nối LinkedIn cá nhân 1 chạm (`server/services/linkedin.ts`):** Tạo App miễn phí tại `https://www.linkedin.com/developers/apps`, bật *Share on LinkedIn* + *Sign In with LinkedIn using OpenID Connect*, thêm Redirect URL `https://<app-cua-ban>.onrender.com/api/linkedin/oauth/callback`, rồi bấm **Kết nối LinkedIn 1 chạm** ngay trên tab **3D Cute & 90 Ngày** (hỗ trợ gia hạn token 60 ngày chỉ với 1 bấm).
- **GitHub Secrets cần có cho Hybrid Worker 0đ:** `VELOCE_STUDIO_URL`, `CRON_SECRET`, `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`.

