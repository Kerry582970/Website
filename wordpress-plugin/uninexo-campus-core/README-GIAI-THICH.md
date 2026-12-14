# Giải thích chi tiết Plugin WordPress: `UniNexo Campus Core & SEO Connector`

Plugin nằm tại `wordpress-plugin/uninexo-campus-core/uninexo-campus-core.php`. Bạn có thể nén thư mục `uninexo-campus-core` thành file `.zip` rồi tải lên **WordPress Admin → Plugins → Add New → Upload Plugin** để kích hoạt và chạy ngay không lỗi.

## Giải thích từng phần trong mã nguồn PHP

1. **Chặn truy cập trực tiếp (`if ( ! defined( 'ABSPATH' ) ) exit;`)**:
   - Đảm bảo file PHP chỉ chạy bên trong môi trường WordPress, tránh lỗi bảo mật khi người lạ gọi trực tiếp đường dẫn file.

2. **Tạo trang Cài đặt trong WP Admin (`uninexo_register_admin_menu` & `uninexo_register_settings`)**:
   - Sử dụng hook `admin_menu` và `add_options_page()` để thêm mục **Settings → UniNexo Core**.
   - Sử dụng Settings API (`register_setting`) kèm hàm lọc dữ liệu đầu vào (`sanitize_text_field`, `esc_url_raw`) để lưu an toàn vào bảng `wp_options`:
     - Mã xác minh **Google Search Console**
     - Mã đo lường **Google Analytics 4 (GA4)**
     - Số điện thoại **Zalo** (`0937401578`) và đường dẫn **Facebook** (`https://www.facebook.com/Khangle582970/`).

3. **Tự động kết nối Google Search Console & Google Analytics 4 (`uninexo_inject_google_tags`)**:
   - Gắn vào hook `wp_head` (độ ưu tiên `5`).
   - Khi đã nhập mã trong trang Cài đặt, plugin tự động xuất thẻ `<meta name="google-site-verification" ...>` giúp Google Search Console xác minh quyền sở hữu website, và chèn script bất đồng bộ `gtag.js` của **Google Analytics 4** (không làm chậm tải trang).

4. **Shortcode `[uninexo_contact_bar]`**:
   - Dùng `add_shortcode()` và `ob_start()` / `ob_get_clean()` để hiển thị thanh liên hệ nhanh gồm nút **Nhắn Zalo** (`https://zalo.me/0937401578`) và **Facebook** (`https://www.facebook.com/Khangle582970/`) ở bất kỳ trang hay bài viết nào.

5. **Shortcode `[uninexo_gpa_quick]`**:
   - Cung cấp tiện ích quy đổi điểm hệ 10 sang điểm chữ và hệ 4.0 theo thời gian thực ngay trong bài viết WordPress mà không cần cài thêm thư viện ngoài.
