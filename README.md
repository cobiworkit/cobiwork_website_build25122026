# Website Cobi Work (VI · EN · KO · ZH)

Website tĩnh nhiều trang cho **Cobi Work**, coworking space tại Cobi Tower I-II, Phú Mỹ Hưng. Bố cục và chức năng tham khảo wework.com. Site được tối ưu cho SEO và chạy quảng cáo Google, Facebook và TikTok.

- 14 trang × 4 ngôn ngữ = **56 trang**, cộng thêm 404, `sitemap.xml` và `robots.txt`
- Không cần framework hay database. Upload thư mục `dist/` lên bất kỳ hosting nào (cPanel, Netlify, Cloudflare Pages, Vercel, S3…)
- Danh sách chức năng WeWork mà Cobi chưa có, đang chờ duyệt: **[docs/FEATURE-REVIEW.md](docs/FEATURE-REVIEW.md)**

## Cấu trúc trang

| Trang | Tiếng Việt (gốc) | EN / KO / ZH (`/en/`, `/ko/`, `/zh/`) |
|---|---|---|
| Trang chủ | `/` | `/en/` |
| Tổng quan và so sánh giải pháp | `/khong-gian-lam-viec/` | `/en/workspaces/` |
| Văn phòng riêng | `/van-phong-rieng/` | `/en/private-office/` |
| Coworking | `/coworking/` | `/en/coworking/` |
| Phòng họp và hội trường | `/phong-hop/` | `/en/meeting-rooms/` |
| Vé ngày 99K | `/ve-ngay/` | `/en/day-pass/` |
| Địa điểm Cobi Tower | `/cobi-tower/` | `/en/cobi-tower/` |
| Cộng đồng và sự kiện | `/cong-dong/` | `/en/community/` |
| Đặt lịch tham quan | `/dat-lich-tham-quan/` | `/en/book-a-tour/` |
| Liên hệ | `/lien-he/` | `/en/contact/` |
| Câu hỏi thường gặp | `/cau-hoi-thuong-gap/` | `/en/faq/` |
| Trang cảm ơn (đo chuyển đổi, noindex) | `/cam-on/` | `/en/thank-you/` |
| Chính sách bảo mật / Điều khoản | `/chinh-sach-bao-mat/`, `/dieu-khoan-su-dung/` | `/en/privacy-policy/`, `/en/terms/` |

## Trang quản trị (CMS)

> **Mới (12/2026): COBI WORK Marketing Platform** (`C:\Project\cobiwork-platform`) thay cho Sveltia CMS.
> Nội dung được soạn, duyệt và xuất bản trên Platform; khi xuất bản, Platform gọi build lại website:
> `npm run build:cms` (= `CMS_URL=<địa chỉ Platform> node scripts/pull-cms.mjs && node src/build.mjs`).
> Khi có file `content/.cms-managed`, các file nội dung bên dưới do Platform ghi đè — **không sửa tay**,
> và trang `/admin` Sveltia cũ không còn được build. Landing page chiến dịch nằm ở `content/landing/<lang>/*.json`
> và hiển thị tại `/lp/<slug>/` (`/en/lp/<slug>/`...). Form gửi lead về `<Platform>/api/leads/submit`.


Admin đăng nhập `/admin` để viết **Tin tức / Blog** (4 ngôn ngữ), sửa hotline, giá, mã quảng cáo, FAQ, sự kiện, đánh giá và thông tin chi nhánh mà không cần sửa code. Hướng dẫn cài đặt (GitHub + Cloudflare Pages + đăng nhập): **[docs/ADMIN-CMS.md](docs/ADMIN-CMS.md)**.

| Nội dung | File (CMS sửa) |
|---|---|
| Bài viết blog | `content/blog/<vi|en|ko|zh>/<slug>.md` |
| Liên hệ, giá, mã quảng cáo, link form | `content/settings.json` (ghi đè giá trị mặc định trong `site.config.mjs`) |
| FAQ, sự kiện, đánh giá, chi nhánh | `content/data/<vi|en|ko|zh>.json` |
| Ảnh tải lên | `assets/img/uploads/` |

## Sửa nội dung

| Muốn sửa | File |
|---|---|
| Số điện thoại, email, Zalo, địa chỉ, giá, mã tracking, endpoint form | `site.config.mjs` |
| Chữ trên web (từng ngôn ngữ) | `src/i18n/vi.mjs`, `en.mjs`, `ko.mjs`, `zh.mjs` |
| Đường dẫn URL | `src/routes.mjs` |
| Bố cục trang | `src/pages.mjs`, `src/components.mjs`, `src/layout.mjs` |
| Giao diện | `assets/css/style.css` |
| Ảnh | Bỏ ảnh vào `assets/img/` rồi chạy `npm run images` |

Khi build, script tự cảnh báo nếu một ngôn ngữ thiếu key so với tiếng Việt.

## Lệnh

```bash
npm run images
```
Tối ưu ảnh (WebP và nhiều kích thước). Cần cài Pillow trước: `pip install pillow`.

```bash
npm run build
```
Build vào thư mục `dist/`.

```bash
npm run dev
```
Build rồi mở bản xem thử tại http://localhost:4321.

```bash
node scripts/check.mjs
```
Kiểm tra SEO: title, description, H1, hreflang, JSON-LD, link và ảnh hỏng.

## Deploy

- **cPanel / Apache**: upload *toàn bộ nội dung* trong `dist/` vào `public_html/`. File `.htaccess` đã có sẵn các thiết lập: chuyển hướng HTTPS, bỏ www, trang 404, gzip, cache.
- **Netlify / Cloudflare Pages**: build command `npm run build`, publish directory `dist`. File `_headers` đã có sẵn.

Sau khi lên domain:
1. **Google Search Console**: xác minh domain (điền `googleSiteVerification` hoặc xác minh qua DNS), sau đó gửi `https://cobiwork.vn/sitemap.xml`.
2. **Google Business Profile**: địa chỉ phải khớp với `site.config.mjs`.
3. Kiểm tra structured data tại https://search.google.com/test/rich-results.

## Nhận lead từ form

1. Làm theo hướng dẫn ở đầu file `integrations/google-apps-script.gs`. Lead sẽ ghi vào Google Sheet và gửi email thông báo.
2. Dán URL Web App vào `formEndpoint` trong `site.config.mjs`, rồi chạy `npm run build`.

Mỗi lead gửi kèm: loại form, ngôn ngữ, `utm_*`, `gclid`, `gbraid`, `wbraid`, `fbclid`, `ttclid`, nguồn đầu tiên, referrer, landing page.

Khi **chưa** cấu hình endpoint, form sẽ mở email soạn sẵn gửi tới `leasing@cobiwork.vn` để không mất lead.

## Quảng cáo và đo lường

Điền mã vào `tracking` trong `site.config.mjs`. Mã nào để trống thì script đó không được chèn vào trang.

**Khuyến nghị:** chỉ dùng **Google Tag Manager** (`gtmId`), rồi cấu hình GA4, Google Ads và các pixel bên trong GTM.

Các sự kiện website đẩy vào `dataLayer`:

| Sự kiện | Khi nào | Dùng làm |
|---|---|---|
| `generate_lead` (`form_type`, `event_id`) | Gửi form thành công | **Chuyển đổi chính** cho Google Ads / GA4 |
| `thank_you_view` | Mở trang cảm ơn | Chuyển đổi dự phòng (theo URL) |
| `click_call`, `click_zalo`, `click_whatsapp`, `click_email` | Bấm gọi / Zalo / WhatsApp / email | Chuyển đổi phụ |
| `form_start` | Bắt đầu điền form | Tối ưu phễu |
| `finder_search` | Dùng ô "Tìm không gian" | Hành vi |

- **Meta Pixel** (`metaPixelId`): tự gửi `PageView`, `Lead` (có `eventID` để khử trùng lặp nếu sau này dùng Conversions API) và `Contact`.
- **TikTok Pixel** (`tiktokPixelId`): tự gửi `SubmitForm` và `Contact`.
- **Cookie consent**: dùng Google Consent Mode v2. Chọn chế độ qua `consentMode`: `opt-in` hoặc `notice`.

**Gợi ý landing page cho từng chiến dịch:**
- "thuê văn phòng quận 7", "văn phòng trọn gói" → `/van-phong-rieng/`
- "coworking quận 7", "chỗ ngồi làm việc" → `/coworking/`
- "thuê phòng họp quận 7", "hội trường hội thảo" → `/phong-hop/`
- Vé ngày, khách mới → `/ve-ngay/`
- Khách Hàn Quốc → `/ko/` · Khách Trung Quốc / Đài Loan → `/zh/` · Khách quốc tế → `/en/`

Gắn UTM vào link quảng cáo, ví dụ: `?utm_source=facebook&utm_medium=paid&utm_campaign=office_q4`
