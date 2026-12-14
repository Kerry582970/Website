<?php
/**
 * Plugin Name: UniNexo Campus Core & SEO Connector
 * Plugin URI:  https://uninexo.edu.vn
 * Description: Plugin WordPress tự phát triển cho hệ sinh thái sinh viên UniNexo: kết nối Google Search Console & Google Analytics (GA4), thanh liên hệ Zalo/Facebook giảng viên & sinh viên, và tiện ích quy đổi GPA hệ 4.
 * Version:     1.0.0
 * Author:      Nhóm phát triển UniNexo (Lê Chí Khang)
 * License:     GPL-2.0+
 * Text Domain: uninexo-campus-core
 */

if ( ! defined( 'ABSPATH' ) ) {
    exit; // Chặn truy cập trực tiếp vào file PHP để đảm bảo bảo mật.
}

/**
 * 1. Đăng ký trang Cài đặt "UniNexo Core" trong WordPress Admin
 */
function uninexo_register_admin_menu() {
    add_options_page(
        'Cài đặt UniNexo Core & Google SEO',
        'UniNexo Core',
        'manage_options',
        'uninexo-campus-core',
        'uninexo_render_settings_page'
    );
}
add_action( 'admin_menu', 'uninexo_register_admin_menu' );

/**
 * 2. Đăng ký các tùy chọn lưu trong bảng wp_options (Google Search Console & GA4)
 */
function uninexo_register_settings() {
    register_setting( 'uninexo_core_group', 'uninexo_gsc_verification', 'sanitize_text_field' );
    register_setting( 'uninexo_core_group', 'uninexo_ga4_measurement_id', 'sanitize_text_field' );
    register_setting( 'uninexo_core_group', 'uninexo_zalo_phone', 'sanitize_text_field' );
    register_setting( 'uninexo_core_group', 'uninexo_facebook_url', 'esc_url_raw' );
}
add_action( 'admin_init', 'uninexo_register_settings' );

/**
 * 3. Giao diện trang Cài đặt trong WP Admin
 */
function uninexo_render_settings_page() {
    if ( ! current_user_can( 'manage_options' ) ) {
        return;
    }
    ?>
    <div class="wrap">
        <h1>UniNexo Campus Core — Kết nối Google Search Console, GA4 &amp; Liên hệ</h1>
        <form method="post" action="options.php">
            <?php settings_fields( 'uninexo_core_group' ); ?>
            <table class="form-table" role="presentation">
                <tr>
                    <th scope="row"><label for="uninexo_gsc_verification">Mã xác minh Google Search Console</label></th>
                    <td>
                        <input name="uninexo_gsc_verification" id="uninexo_gsc_verification" type="text" class="regular-text"
                               value="<?php echo esc_attr( get_option( 'uninexo_gsc_verification', '' ) ); ?>"
                               placeholder="VD: abcd1234xyz..." />
                    </td>
                </tr>
                <tr>
                    <th scope="row"><label for="uninexo_ga4_measurement_id">Mã đo lường Google Analytics (GA4)</label></th>
                    <td>
                        <input name="uninexo_ga4_measurement_id" id="uninexo_ga4_measurement_id" type="text" class="regular-text"
                               value="<?php echo esc_attr( get_option( 'uninexo_ga4_measurement_id', '' ) ); ?>"
                               placeholder="VD: G-XXXXXXXXXX" />
                    </td>
                </tr>
                <tr>
                    <th scope="row"><label for="uninexo_zalo_phone">Số điện thoại Zalo Hỗ trợ</label></th>
                    <td>
                        <input name="uninexo_zalo_phone" id="uninexo_zalo_phone" type="text" class="regular-text"
                               value="<?php echo esc_attr( get_option( 'uninexo_zalo_phone', '0937401578' ) ); ?>" />
                    </td>
                </tr>
                <tr>
                    <th scope="row"><label for="uninexo_facebook_url">Đường dẫn Facebook Hỗ trợ</label></th>
                    <td>
                        <input name="uninexo_facebook_url" id="uninexo_facebook_url" type="url" class="regular-text"
                               value="<?php echo esc_url( get_option( 'uninexo_facebook_url', 'https://www.facebook.com/Khangle582970/' ) ); ?>" />
                    </td>
                </tr>
            </table>
            <?php submit_button( 'Lưu cấu hình UniNexo' ); ?>
        </form>
        <hr />
        <h2>Shortcode có sẵn để chèn vào Trang / Bài viết</h2>
        <ul>
            <li><code>[uninexo_contact_bar]</code> — Hiển thị thanh liên hệ Zalo &amp; Facebook (Lê Chí Khang — Hỗ trợ sinh viên).</li>
            <li><code>[uninexo_gpa_quick]</code> — Hiển thị tiện ích quy đổi nhanh điểm hệ 10 sang điểm chữ và hệ 4.0.</li>
        </ul>
    </div>
    <?php
}

/**
 * 4. Tự động chèn Google Search Console & Google Analytics 4 vào <head>
 */
function uninexo_inject_google_tags() {
    $gsc_code = trim( (string) get_option( 'uninexo_gsc_verification', '' ) );
    $ga4_id   = trim( (string) get_option( 'uninexo_ga4_measurement_id', '' ) );

    if ( ! empty( $gsc_code ) ) {
        echo '<meta name="google-site-verification" content="' . esc_attr( $gsc_code ) . '" />' . "\n";
    }

    if ( ! empty( $ga4_id ) && preg_match( '/^G-[A-Z0-9]+$/i', $ga4_id ) ) {
        ?>
        <!-- Google Analytics 4 (GA4) via UniNexo Core -->
        <script async src="https://www.googletagmanager.com/gtag/js?id=<?php echo esc_attr( $ga4_id ); ?>"></script>
        <script>
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '<?php echo esc_js( $ga4_id ); ?>');
        </script>
        <?php
    }
}
add_action( 'wp_head', 'uninexo_inject_google_tags', 5 );

/**
 * 5. Shortcode [uninexo_contact_bar]: Thanh liên hệ Zalo & Facebook
 */
function uninexo_contact_bar_shortcode() {
    $zalo = preg_replace( '/[^0-9]/', '', (string) get_option( 'uninexo_zalo_phone', '0937401578' ) );
    $fb   = esc_url( (string) get_option( 'uninexo_facebook_url', 'https://www.facebook.com/Khangle582970/' ) );

    ob_start();
    ?>
    <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;padding:16px 20px;border-radius:14px;background:#F4F8FF;border:1px solid #D6E4FF;font-family:sans-serif;">
        <div>
            <strong style="color:#24344D;font-size:15px;">Liên hệ Hỗ trợ UniNexo — Lê Chí Khang (Sinh viên)</strong>
            <div style="color:#64748B;font-size:13px;">SĐT / Zalo: <?php echo esc_html( $zalo ); ?></div>
        </div>
        <div style="display:flex;gap:8px;">
            <a href="https://zalo.me/<?php echo esc_attr( $zalo ); ?>" target="_blank" rel="noopener noreferrer"
               style="padding:8px 14px;border-radius:10px;background:#0068FF;color:#fff;text-decoration:none;font-weight:600;font-size:13px;">Nhắn Zalo</a>
            <a href="<?php echo $fb; ?>" target="_blank" rel="noopener noreferrer"
               style="padding:8px 14px;border-radius:10px;background:#1877F2;color:#fff;text-decoration:none;font-weight:600;font-size:13px;">Facebook</a>
        </div>
    </div>
    <?php
    return ob_get_clean();
}
add_shortcode( 'uninexo_contact_bar', 'uninexo_contact_bar_shortcode' );

/**
 * 6. Shortcode [uninexo_gpa_quick]: Công cụ quy đổi điểm nhanh hệ 10 -> hệ 4
 */
function uninexo_gpa_quick_shortcode() {
    ob_start();
    ?>
    <div style="padding:16px;border-radius:14px;background:#FFFFFF;border:1px solid #E2E8F0;max-width:420px;font-family:sans-serif;">
        <strong style="display:block;margin-bottom:8px;color:#24344D;">Quy đổi nhanh điểm hệ 10 → 4.0 (UniNexo)</strong>
        <input type="number" min="0" max="10" step="0.1" value="8.5"
               oninput="var v=parseFloat(this.value)||0;var r=v>=8.5?'A (4.0)':v>=8?'B+ (3.5)':v>=7?'B (3.0)':v>=6.5?'C+ (2.5)':v>=5.5?'C (2.0)':v>=5?'D+ (1.5)':v>=4?'D (1.0)':'F (0.0)';this.nextElementSibling.textContent='Kết quả: '+r;"
               style="width:100%;padding:8px 10px;border:1px solid #CBD5E1;border-radius:8px;margin-bottom:8px;" />
        <div style="font-weight:700;color:#3984F5;font-size:14px;">Kết quả: A (4.0)</div>
    </div>
    <?php
    return ob_get_clean();
}
add_shortcode( 'uninexo_gpa_quick', 'uninexo_gpa_quick_shortcode' );
