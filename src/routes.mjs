// Đường dẫn (slug) của từng trang theo ngôn ngữ.
// Tiếng Việt dùng slug tiếng Việt không dấu để tối ưu SEO trong nước;
// EN / KO / ZH dùng slug tiếng Anh (slug tiếng Hàn/Trung sẽ bị mã hoá %xx trên URL).
import config from '../site.config.mjs';

export const routes = {
  home:      { vi: '',                    en: '',               ko: '',               zh: '' },
  spaces:    { vi: 'khong-gian-lam-viec', en: 'workspaces',     ko: 'workspaces',     zh: 'workspaces' },
  office:    { vi: 'van-phong-rieng',     en: 'private-office', ko: 'private-office', zh: 'private-office' },
  coworking: { vi: 'coworking',           en: 'coworking',      ko: 'coworking',      zh: 'coworking' },
  meeting:   { vi: 'phong-hop',           en: 'meeting-rooms',  ko: 'meeting-rooms',  zh: 'meeting-rooms' },
  daypass:   { vi: 've-ngay',             en: 'day-pass',       ko: 'day-pass',       zh: 'day-pass' },
  location:  { vi: 'cobi-tower',          en: 'cobi-tower',     ko: 'cobi-tower',     zh: 'cobi-tower' },
  longhau:   { vi: 'long-hau',            en: 'long-hau',       ko: 'long-hau',       zh: 'long-hau' },
  blog:      { vi: 'tin-tuc',             en: 'blog',           ko: 'blog',           zh: 'blog' },
  community: { vi: 'cong-dong',           en: 'community',      ko: 'community',      zh: 'community' },
  tour:      { vi: 'dat-lich-tham-quan',  en: 'book-a-tour',    ko: 'book-a-tour',    zh: 'book-a-tour' },
  contact:   { vi: 'lien-he',             en: 'contact',        ko: 'contact',        zh: 'contact' },
  faq:       { vi: 'cau-hoi-thuong-gap',  en: 'faq',            ko: 'faq',            zh: 'faq' },
  thanks:    { vi: 'cam-on',              en: 'thank-you',      ko: 'thank-you',      zh: 'thank-you' },
  privacy:   { vi: 'chinh-sach-bao-mat',  en: 'privacy-policy', ko: 'privacy-policy', zh: 'privacy-policy' },
  terms:     { vi: 'dieu-khoan-su-dung',  en: 'terms',          ko: 'terms',          zh: 'terms' },
};

// Trang không cho Google index (trang cảm ơn dùng để đo chuyển đổi)
// Trang Long Hậu: noindex cho tới khi admin bật "Công khai chi nhánh" trong /admin (xử lý trong pages.mjs)
export const noindexPages = new Set(['thanks']);

export const langPrefix = (lang) => (lang === config.defaultLang ? '' : `/${lang}`);

/** Đường dẫn tương đối của trang, luôn kết thúc bằng "/" */
export function path(key, lang) {
  const slug = routes[key]?.[lang];
  if (slug === undefined) throw new Error(`Unknown route ${key}/${lang}`);
  return `${langPrefix(lang)}/${slug ? slug + '/' : ''}`;
}

/** URL tuyệt đối (canonical, hreflang, sitemap) */
export const absUrl = (key, lang) => config.siteUrl + path(key, lang);

/** File output trong thư mục dist */
export const outFile = (key, lang) => `${path(key, lang).replace(/^\//, '')}index.html`;
