// =====================================================================
//  COBI WORK — CẤU HÌNH WEBSITE
//  Giá trị mặc định ở đây. Các mục contact / pricing / social / tracking /
//  consentMode / formEndpoint được GHI ĐÈ bởi content/settings.json —
//  file admin sửa qua trang quản trị /admin (Sveltia CMS).
// =====================================================================
import fs from 'node:fs';

const settingsFile = new URL('./content/settings.json', import.meta.url);
const cms = fs.existsSync(settingsFile) ? JSON.parse(fs.readFileSync(settingsFile, 'utf8')) : {};
const merge = (base, over) => (over && typeof over === 'object' ? { ...base, ...over } : base);

const defaults = {
  // Domain chính thức (không có dấu / ở cuối). Dùng cho canonical, sitemap, hreflang, Open Graph.
  siteUrl: 'https://cobiwork.vn',
  brand: 'Cobi Work',

  // Ngôn ngữ mặc định nằm ở gốc "/" — các ngôn ngữ khác nằm ở /en/, /ko/, /zh/
  defaultLang: 'vi',
  languages: ['vi', 'en', 'ko', 'zh'],

  contact: {
    phone: '+84369888282',          // định dạng E.164 cho link tel:
    phoneDisplay: '+84 369 888 282',
    zalo: 'https://zalo.me/84369888282',
    whatsapp: 'https://wa.me/84369888282',
    email: 'leasing@cobiwork.vn',
  },

  // Pháp nhân đứng sau tên giao dịch COBI WORK. Chép đúng theo Giấy chứng nhận ĐKDN
  // số 0314781731, đăng ký thay đổi lần thứ 10 ngày 28/01/2026. Không tự sửa câu chữ.
  company: {
    nameVi: 'CÔNG TY TNHH COBI ONE',
    nameEn: 'COBI ONE COMPANY LIMITED',
    tradingName: 'COBI WORK',
    registrationNumber: '0314781731',
    addressVi: 'Phòng 1601, Tầng 16, Tòa nhà Cobi Tower II, số 2-4 Đường số 8, Phường Tân Mỹ, Thành phố Hồ Chí Minh, Việt Nam',
    addressEn: 'Room 1601, 16th Floor, Cobi Tower II Building, 2-4 Street No. 8, Tan My Ward, Ho Chi Minh City, Vietnam',
  },
  address: {
    building: 'Cobi Tower I-II',
    // TODO: xác nhận số nhà / tên đường chính xác (xem docs/FEATURE-REVIEW.md)
    street: 'Cobi Tower I-II, Phú Mỹ Hưng',
    ward: 'Phường Tân Mỹ',
    city: 'Thành phố Hồ Chí Minh',
    postalCode: '700000',
    country: 'VN',
    // địa chỉ ngắn hiển thị ở trang en / ko / zh
    local: {
      en: 'Cobi Tower I-II, Tan My Ward, Ho Chi Minh City',
      ko: 'Cobi Tower I-II, 떤미동, 호치민시',
      zh: 'Cobi Tower I-II，新美坊，胡志明市',
    },
    lat: 10.73065449251553,
    lng: 106.72241625518676,
    mapsEmbed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3920.0496450001942!2d106.72241625518676!3d10.73065449251553!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x317525f46b232607%3A0x784e860aec9c7081!2sCOBI%20TOWER%202!5e0!3m2!1sen!2sus!4v1783929255837!5m2!1sen!2sus',
    mapsLink: 'https://www.google.com/maps/search/?api=1&query=COBI+TOWER+2&query_place_id=0x317525f46b232607:0x784e860aec9c7081',
  },

  social: {
    facebook: 'https://www.facebook.com/cobiwork.vn',
    instagram: 'https://www.instagram.com/cobiwork.vn',
    linkedin: 'https://www.linkedin.com/company/cobiwork',
  },

  // Giá hiển thị trên web + structured data. Để null nếu muốn ẩn.
  pricing: {
    hotDeskUsdMonth: 105,
    meetingRoomUsdFrom: 17,
    dayPassVnd: 99000,
  },

  // ---------------- QUẢNG CÁO & ĐO LƯỜNG ----------------
  // Để trống ('') thì script tương ứng sẽ KHÔNG được chèn vào trang.
  tracking: {
    gtmId: '',            // Google Tag Manager, ví dụ 'GTM-ABCD123' (khuyến nghị: cài GA4 + Google Ads trong GTM)
    ga4Id: '',            // Chỉ điền nếu KHÔNG dùng GTM, ví dụ 'G-XXXXXXXXXX'
    metaPixelId: '',      // Facebook / Instagram Ads, ví dụ '1234567890'
    tiktokPixelId: '',    // TikTok Ads (tuỳ chọn)
    googleSiteVerification: '', // mã xác minh Google Search Console
  },

  // Chế độ cookie (chỉ hiện banner khi có ít nhất 1 mã tracking ở trên):
  //  'opt-in' : chỉ đo lường sau khi khách bấm "Đồng ý" (an toàn nhất theo Nghị định 13/2023)
  //  'notice' : đo lường ngay, banner chỉ mang tính thông báo (đo được nhiều chuyển đổi hơn)
  consentMode: 'opt-in',

  // ---------------- NHẬN LEAD TỪ FORM ----------------
  // URL Web App của Google Apps Script (xem integrations/google-apps-script.gs)
  // Mọi form (đặt lịch tham quan, báo giá, đặt phòng họp, vé ngày, liên hệ) sẽ gửi về đây.
  // Nếu để trống, form sẽ mở email soạn sẵn gửi tới contact.email để không mất lead.
  formEndpoint: '',
};

// Biến môi trường của nơi host (Netlify) được ƯU TIÊN hơn content/settings.json: mỗi lần kéo nội dung từ CMS chạy trên máy,
// settings.json bị ghi formEndpoint = localhost, nên giá trị thật phải nằm ở Netlify.
//   FORM_ENDPOINT  nơi nhận lead     GTM_ID  chỉ đặt ở site thật (không đặt ở site thử)     CONSENT_MODE  opt-in | notice
const env = (k) => (process.env[k] || '').trim();

export default {
  ...defaults,
  contact: merge(defaults.contact, cms.contact),
  pricing: merge(defaults.pricing, cms.pricing),
  social: merge(defaults.social, cms.social),
  tracking: { ...merge(defaults.tracking, cms.tracking), ...(env('GTM_ID') && { gtmId: env('GTM_ID') }) },
  consentMode: env('CONSENT_MODE') || cms.consentMode || defaults.consentMode,
  formEndpoint: env('FORM_ENDPOINT') || (cms.formEndpoint ?? defaults.formEndpoint),
};
