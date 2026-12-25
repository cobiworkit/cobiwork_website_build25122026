// Các thành phần giao diện (bố cục tham khảo JustCo, màu thương hiệu Cobi Work)
import fs from 'node:fs';
import config from '../site.config.mjs';
import { path } from './routes.mjs';

const manifestFile = new URL('../assets/img/opt/manifest.json', import.meta.url);
const manifest = fs.existsSync(manifestFile) ? JSON.parse(fs.readFileSync(manifestFile, 'utf8')) : {};

// Dấu **...** trong câu chữ = cụm cần nhấn. esc() bỏ dấu đi (meta, thuộc tính, chỗ không nhấn); rich() biến thành <strong class="hl">.
export const esc = (s = '') =>
  String(s).replace(/\*\*/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const rich = (s = '') =>
  String(s).split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 ? `<strong class="hl">${esc(part)}</strong>` : esc(part))).join('');

export const PRODUCTS = ['office', 'coworking', 'meeting', 'daypass'];

/** Địa chỉ ngắn theo ngôn ngữ (tiếng Việt lấy từ config.address; ngôn ngữ khác lấy config.address.local) */
export const addrLine = (lang) => config.address.local?.[lang] || `${config.address.building}, ${config.address.ward}, ${config.address.city}`;
export const PRODUCT_IMG = { office: 'private-office', coworking: 'hot-desk', meeting: 'meeting-room', daypass: 'hero' };
export const CLIENTS = ['7-Eleven', 'Zwilling', 'Essilor', 'ASUS', 'InBody', 'Kyouwa', 'Saigon Young Professionals', 'Dong A University'];
export const AMENITIES = ['clock', 'wifi', 'reception', 'meeting', 'coffee', 'lounge', 'desk', 'lock', 'support', 'mail', 'parking'];
export const PLACE_IMG = ['location-1', 'location-2', 'location', 'location-3', 'location-4', 'location-5'];
// Các chi nhánh: key = route của trang chi nhánh
export const BRANCHES = [
  { key: 'location', id: 'cobi-tower', city: 'hcm', img: 'difference' },
  { key: 'longhau', id: 'long-hau', city: 'longhau', img: 'longhau-placeholder' },
];
export const GALLERY = ['hero', 'difference', 'private-office', 'hot-desk', 'meeting-room', 'event-1', 'location-5', 'event-6'];
// Số người mặc định cho bộ đếm quy mô ở mỗi loại không gian
const DEFAULT_SIZE = { office: [2, 6, 16], coworking: [1, 1], meeting: [10, 50], daypass: [1] };

// ---------------------------------------------------------------- icons (nét mảnh)
const ICONS = {
  wifi: '<path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><circle cx="12" cy="20" r="1"/>',
  coffee: '<path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><path d="M6 2v2M10 2v2M14 2v2"/>',
  meeting: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  reception: '<path d="M3 20a1 1 0 0 1-1-1v-1a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1Z"/><path d="M20 16a8 8 0 1 0-16 0"/><path d="M12 4v4"/><path d="M10 4h4"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  support: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
  desk: '<rect width="20" height="14" x="2" y="3" rx="2"/><path d="M8 21h8M12 17v4"/>',
  lounge: '<path d="M20 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v3"/><path d="M2 16a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z"/><path d="M4 18v2M20 18v2"/>',
  lock: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  parking: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 17V7h4a3 3 0 0 1 0 6H9"/>',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4.2-4.2"/>',
  checkCircle: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  chevronRight: '<path d="m9 18 6-6-6-6"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
  chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  whatsapp: '<path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21"/><path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1"/>',
  pin: '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
  calendar: '<path d="M8 2v4M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  walk: '<circle cx="13" cy="4" r="2"/><path d="m9 20 3-6 3 3v4"/><path d="M7 11l3-3 3 1 2 3h3"/><path d="m10 8-2 6"/>',
  car: '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',
  grow: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 6-6"/><path d="M15 8h5v5"/>',
  key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>',
  leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
  bulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6M10 22h4"/>',
  flex: '<path d="m16 3 4 4-4 4"/><path d="M20 7H4"/><path d="m8 21-4-4 4-4"/><path d="M4 17h16"/>',
  mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v3"/>',
  spark: '<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
  images: '<rect width="18" height="14" x="3" y="5" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5L5 19"/>',
  facebook: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
  instagram: '<rect width="20" height="20" x="2" y="2" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><path d="M17.5 6.5h.01"/>',
  linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/>',
  office: '<rect width="16" height="20" x="4" y="2" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/>',
  coworking: '<circle cx="12" cy="5" r="2"/><circle cx="5" cy="12" r="2"/><circle cx="19" cy="12" r="2"/><circle cx="12" cy="19" r="2"/><path d="M12 7v3M7 12h3M14 12h3M12 14v3"/>',
  daypass: '<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2M13 17v2M13 11v2"/>',
};
export const icon = (name, cls = 'icon') =>
  `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
const PRODUCT_ICON = { office: 'office', coworking: 'coworking', meeting: 'calendar', daypass: 'daypass' };

// ---------------------------------------------------------------- cờ ngôn ngữ (SVG, hiển thị đúng trên Windows)
const FLAGS = {
  vi: '<rect width="30" height="20" fill="#da251d"/><polygon points="15,4 16.4,8.2 20.7,8.2 17.2,10.8 18.5,15 15,12.4 11.5,15 12.8,10.8 9.3,8.2 13.6,8.2" fill="#ff0"/>',
  en: '<rect width="30" height="20" fill="#012169"/><path d="M0,0 30,20M30,0 0,20" stroke="#fff" stroke-width="4"/><path d="M0,0 30,20M30,0 0,20" stroke="#c8102e" stroke-width="1.5"/><path d="M15,0v20M0,10h30" stroke="#fff" stroke-width="6"/><path d="M15,0v20M0,10h30" stroke="#c8102e" stroke-width="3.5"/>',
  ko: '<rect width="30" height="20" fill="#fff" stroke="#ddd" stroke-width=".5"/><circle cx="15" cy="10" r="5" fill="#c60c30"/><path d="M10,10a5,5 0 0 0 10,0a2.5,2.5 0 0 0-5,0a2.5,2.5 0 0 1-5,0" fill="#003478"/><path d="M5,4l3,2M4,6l3,2M25,4l-3,2M26,6l-3,2M5,16l3-2M4,14l3-2M25,16l-3-2M26,14l-3-2" stroke="#222" stroke-width="1"/>',
  zh: '<rect width="30" height="20" fill="#de2910"/><polygon points="5,2.5 6,5.5 9,5.5 6.6,7.3 7.5,10.2 5,8.4 2.5,10.2 3.4,7.3 1,5.5 4,5.5" fill="#ffde00"/><g fill="#ffde00"><circle cx="10.5" cy="2.5" r=".9"/><circle cx="12.5" cy="4.8" r=".9"/><circle cx="12.5" cy="7.8" r=".9"/><circle cx="10.5" cy="10" r=".9"/></g>',
};
export const flag = (lang) => `<svg class="flag" viewBox="0 0 30 20" width="22" height="15" aria-hidden="true">${FLAGS[lang] || ''}</svg>`;

// ---------------------------------------------------------------- images
export function imgSrc(name, width = 960, ext = 'jpg') {
  const opt = typeof name === 'string' && name.match(/^\/assets\/img\/opt\/(.+)-\d+\.(?:jpg|webp)$/);
  if (opt && manifest[opt[1]]) name = opt[1];
  else if (typeof name === 'string' && (name.startsWith('/') || name.startsWith('http'))) return name;
  const m = manifest[name];
  if (!m) return `/assets/img/${name}.jpg`;
  const w = m.w.find((x) => x >= width) || m.w[m.w.length - 1];
  return `/assets/img/opt/${name}-${w}.${ext}`;
}

export function img(name, alt, { sizes = '100vw', eager = false, cls = '' } = {}) {
  // Đường dẫn dạng /assets/img/opt/<tên>-<rộng>.jpg -> dùng lại bộ ảnh đã tối ưu
  const opt = typeof name === 'string' && name.match(/^\/assets\/img\/opt\/(.+)-\d+\.(?:jpg|webp)$/);
  if (opt && manifest[opt[1]]) name = opt[1];
  else if (typeof name === 'string' && (name.startsWith('/') || name.startsWith('http'))) {
    return `<img src="${esc(name)}" alt="${esc(alt)}"${cls ? ` class="${cls}"` : ''} ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
  }
  const m = manifest[name];
  const c = cls ? ` class="${cls}"` : '';
  const load = eager ? 'fetchpriority="high"' : 'loading="lazy"';
  if (!m) return `<img src="/assets/img/${name}.jpg" alt="${esc(alt)}"${c} ${load} decoding="async">`;
  const big = m.w[m.w.length - 1];
  const set = (ext) => m.w.map((w) => `/assets/img/opt/${name}-${w}.${ext} ${w}w`).join(', ');
  return `<picture><source type="image/webp" srcset="${set('webp')}" sizes="${sizes}"><img src="${imgSrc(name)}" srcset="${set('jpg')}" sizes="${sizes}" width="${big}" height="${Math.round(big * m.ratio)}" alt="${esc(alt)}"${c} ${load} decoding="async"></picture>`;
}

export function preloadImg(name, sizes = '100vw') {
  const m = manifest[name];
  if (!m) return '';
  const set = m.w.map((w) => `/assets/img/opt/${name}-${w}.webp ${w}w`).join(', ');
  return `<link rel="preload" as="image" type="image/webp" imagesrcset="${set}" imagesizes="${sizes}" fetchpriority="high">`;
}

export const logo = (variant = 'dark', cls = 'logo-img') => {
  const l = manifest._logo || { w: 400, h: 100 };
  return `<img src="/assets/img/opt/logo-${variant}.png" alt="Cobi Work" width="${l.w}" height="${l.h}" class="${cls}">`;
};

// ---------------------------------------------------------------- prices
const VND = { vi: (n) => n.toLocaleString('de-DE') + 'đ', en: (n) => n.toLocaleString('en-US') + ' VND', ko: (n) => n.toLocaleString('en-US') + '동', zh: (n) => n.toLocaleString('en-US') + ' 越南盾' };
export const vnd = (lang, n) => (VND[lang] || VND.en)(n);

export function price(ctx, kind) {
  const { t, lang } = ctx;
  const p = config.pricing;
  const from = (v) => `${t.common.from} ${v}`;
  switch (kind) {
    case 'coworking': case 'hotdesk': return p.hotDeskUsdMonth ? `${from('$' + p.hotDeskUsdMonth)}${t.common.perMonth}` : t.common.contactForPrice;
    case 'meeting': return p.meetingRoomUsdFrom ? from('$' + p.meetingRoomUsdFrom) : t.common.contactForPrice;
    case 'daypass': return p.dayPassVnd ? from(vnd(lang, p.dayPassVnd)) : t.common.contactForPrice;
    default: return t.common.contactForPrice;
  }
}

// ---------------------------------------------------------------- basics
export const btn = (href, label, cls = 'btn-primary', extra = '') => `<a class="btn ${cls}" href="${href}"${extra}>${esc(label)}</a>`;
/** Nút mở popup báo giá (điền sẵn sản phẩm + quy mô) */
export const quoteBtn = (label, product = '', size = '', cls = 'btn-primary', branch = '') =>
  `<button type="button" class="btn ${cls}" data-quote="${product}"${size ? ` data-size="${size}"` : ''}${branch ? ` data-branch="${branch}"` : ''}>${esc(label)}</button>`;

/** Tiêu đề mở đầu trang: tách từng chữ để CSS cho chữ trồi lên lần lượt khi tải trang */
export const h1Words = (text) => `<h1 class="rv-words rv-now">${String(text).trim().split(/\s+/).map((w, i) => `<span class="w"><span style="--wi:${Math.min(i, 14)}">${esc(w)}</span></span>`).join(' ')}</h1>`;

// eslint-disable-next-line no-unused-vars
export const secTitle = (title, sub, { left = false, eyebrow = '' } = {}) =>
  `<div class="sec-title${left ? ' sec-title--left' : ''}${sub ? ' sec-title--split' : ''}"><h2>${esc(title)}</h2>${sub ? `<p>${rich(sub)}</p>` : ''}</div>`;

export function checklist(items, cls = '') {
  return `<ul class="checklist ${cls}">${items.map((i) => `<li>${icon('check')}<span>${esc(i)}</span></li>`).join('')}</ul>`;
}

export function breadcrumb(ctx, items) {
  const all = [{ name: ctx.t.common.home, href: path('home', ctx.lang) }, ...items];
  return `<nav class="breadcrumb" aria-label="Breadcrumb"><ol>${all
    .map((b, i) => (i === all.length - 1 ? `<li aria-current="page">${esc(b.name)}</li>` : `<li><a href="${b.href}">${esc(b.name)}</a></li>`))
    .join('')}</ol></nav>`;
}

export function contactCards(ctx) {
  const { t } = ctx;
  const c = config.contact;
  return `<div class="contact-cards">
    <a href="tel:${c.phone}" class="contact-card">${icon('phone')}<span><small>${esc(t.common.hotline)}</small><strong>${esc(c.phoneDisplay)}</strong></span></a>
    <a href="${c.zalo}" target="_blank" rel="noopener" class="contact-card">${icon('chat')}<span><small>Zalo</small><strong>${esc(t.common.zalo)}</strong></span></a>
    <a href="${c.whatsapp}" target="_blank" rel="noopener" class="contact-card">${icon('whatsapp')}<span><small>WhatsApp</small><strong>${esc(c.phoneDisplay)}</strong></span></a>
    <a href="mailto:${c.email}" class="contact-card">${icon('mail')}<span><small>${esc(t.common.email)}</small><strong>${esc(c.email)}</strong></span></a>
  </div>`;
}

// ---------------------------------------------------------------- heroes
/** Hero ảnh tràn viền, chữ trắng bên trái (trang chủ, banner CTA) */
export function heroPhoto(ctx, { image, h1, sub, text, ctas = [], tag = 'h1', cls = '', eager = true }) {
  return `<section class="hero-photo ${cls}">
    <div class="hero-photo__bg" data-parallax="0.12">${img(image, '', { eager, sizes: '100vw' })}</div>
    <div class="container hero-photo__inner">
      <${tag} class="hero-photo__title">${esc(h1)}</${tag}>
      ${sub ? `<p class="hero-photo__sub">${esc(sub)}</p>` : ''}
      ${text ? `<p class="hero-photo__text">${rich(text)}</p>` : ''}
      ${ctas.length ? `<div class="btn-row">${ctas.join('')}</div>` : ''}
    </div>
  </section>`;
}

/** Hero giải pháp: dải nền màu nhạt, ảnh bên trái tràn xuống, chữ bên phải */
export function heroSplit(ctx, { image, h1, sub, text, ctas = [], crumbs, badge }) {
  return `<section class="hero-split"><div class="container hero-split__grid">
    <div class="hero-split__media">${img(image, h1, { eager: true, sizes: '(min-width: 960px) 45vw, 100vw' })}${badge ? `<span class="price-badge"><small>${esc(badge[0])}</small>${esc(badge[1])}</span>` : ''}</div>
    <div class="hero-split__text">
      ${crumbs ? breadcrumb(ctx, crumbs) : ''}
      ${h1Words(h1)}
      ${sub ? `<p class="hero-split__sub">${rich(sub)}</p>` : ''}
      ${text ? `<p>${rich(text)}</p>` : ''}
      ${ctas.length ? `<div class="btn-row">${ctas.join('')}</div>` : ''}
    </div>
  </div></section>`;
}

/** Tiêu đề trang đơn giản trên dải nền nhạt */
export function pageBand(ctx, { h1, sub, crumbs }) {
  return `<section class="page-band"><div class="container">
    ${crumbs ? breadcrumb(ctx, crumbs) : ''}
    ${h1Words(h1)}
    ${sub ? `<p>${esc(sub)}</p>` : ''}
  </div></section>`;
}

// ---------------------------------------------------------------- khối trang chủ (phong cách coworking)
const TEAM_OPTS = ['1', '2-5', '6-15', '16-30', '30+'];

/** Chữ tách từng từ cho hiệu ứng hiện lần lượt (giữ khoảng trắng giữa các từ) */
const wordSpans = (text, cls = 'pw') => String(text).trim().split(/\s+/).map((w) => `<span class="${cls}" data-word>${esc(w)}</span>`).join(' ');

/** Hero trang chủ: chữ + 2 nút hiện ngay trong HTML, ảnh mặt tiền có src thật (không màn tải, không khoá cuộn) */
/** Tách chữ cho hiệu ứng hiện từng từ của portal.js (tiếng Trung không có dấu cách: giữ nguyên một khối) */
const pwords = (text) => String(text).trim().split(/\s+/).map((w) => `<span class="pw" data-word>${esc(w)}</span>`).join(' ');

/** Hero trang chủ "bước qua cánh cửa" (assets/js/portal.js): màn tải -> mặt tiền Cobi Tower mở ra ->
 *  cuộn: tiến vào ô cửa kính, ánh sáng tràn -> màn "Mọi thứ đã sẵn sàng". Không có JS thì hiện ảnh tĩnh. */
export function portalHero(ctx) {
  const { t, lang } = ctx;
  const h = t.pages.home;
  const P = h.portal;
  return `<section class="portal" data-portal aria-label="${esc(h.h1)}">
    <div class="portal__pre" aria-hidden="true">
      <img class="portal__pre-mark" src="/assets/img/opt/wordmark.webp" alt="" width="1600" height="268" data-pi="pre-mark">
      <span class="portal__count" data-pi="counter">00%</span>
    </div>
    <div class="portal__media" data-pl="media">
      <div class="portal__photo" data-pl="photo">
        <img alt="${esc(h.hero.photoAlt)}" width="1448" height="1086" data-portal-src="/assets/img/opt/difference-1448.webp" decoding="async">
        <noscript><img src="/assets/img/opt/difference-1448.jpg" alt="${esc(h.hero.photoAlt)}" width="1448" height="1086"></noscript>
      </div>
      <div class="portal__plane portal__light" data-pl="light" aria-hidden="true"><span class="portal__glow"></span></div>
    </div>
    <div class="portal__copy" data-pl="copy">
      <div class="portal__col">
        <p class="portal__badge" data-pi="badge"><span aria-hidden="true"></span>${esc(h.hero.where)}</p>
        <h1 class="portal__h1" data-pi="headline">${pwords(h.h1)}</h1>
      </div>
      <div class="portal__btns" data-pi="buttons">${btn(path('tour', lang), t.common.bookTour, 'btn-white btn-lg')}${quoteBtn(t.nav.consult, '', '', 'btn-white-outline btn-lg')}</div>
      <p class="portal__lead" data-pi="lead">${esc(P.lead)}</p>
    </div>
    <div class="portal__over" data-pl="over" aria-hidden="true">
      <div class="portal__plane" data-pl="portal"><span class="portal__fill" data-pl="fill"></span><span class="portal__rim" data-pl="rim"></span></div>
    </div>
    <div class="portal__ready" data-pl="ready">
      <div class="portal__mark" data-pr="mark"><img src="/assets/img/opt/wordmark.webp" alt="" width="1600" height="268"></div>
      <div class="portal__card" data-pr="card"><div class="portal__float" data-pr="float">
        <img alt="${esc(P.cardAlt)}" width="1600" height="893" data-portal-src="/assets/img/opt/hero-1600.webp" data-portal-src-sm="/assets/img/opt/hero-960.webp" decoding="async" data-pr="img">
      </div></div>
      <h2 class="portal__h2" aria-label="${esc(`${P.top} ${P.bottom}`)}">
        <span class="portal__top" aria-hidden="true" data-pr="top">${pwords(P.top)}</span>
        <span class="portal__bottom" aria-hidden="true" data-pr="bottom">${pwords(P.bottom)}</span>
      </h2>
      <a class="portal__more" href="${path('location', lang)}" data-pr="more">${icon('plus')}<span>${esc(P.more)}</span></a>
      <p class="portal__text" data-pr="text">${esc(P.text)}</p>
      <a class="btn btn-primary btn-lg portal__cta" href="${path('tour', lang)}" data-pr="cta">${esc(t.common.bookTour)}</a>
      <span class="portal__scroll" data-pr="scroll">${esc(P.scroll)}</span>
    </div>
  </section>
<script>setTimeout(function(){if(window.__cobiPortal)return;var d=document;d.documentElement.classList.add('portal-off');d.documentElement.removeAttribute('data-locked');d.querySelectorAll('img[data-portal-src]').forEach(function(i){if(!i.getAttribute('src'))i.src=i.getAttribute('data-portal-src')})},5000)</script>`;
}

/** Khối mở đầu ngay sau portal: một câu giới thiệu lớn, ba con số nổi bật, liên hệ nhanh và ô tìm chỗ */
export function homeIntro(ctx) {
  const { t, lang } = ctx;
  const h = t.pages.home;
  const branches = BRANCHES.filter((b) => b.key !== 'longhau' || t.pages.longhau.published);
  return `<section class="intro">
  <div class="container">
    <div class="intro__grid">
      <h2 class="intro__statement">${rich(h.sub)}</h2>
      <div class="intro__side">
        ${h.hero.facts?.length ? `<ul class="facts">${h.hero.facts.map((f) => `<li><strong>${esc(f.v)}</strong><span>${esc(f.l)}</span></li>`).join('')}</ul>` : ''}
        <div class="btn-row">${btn(path('tour', lang), t.common.bookTour, 'btn-primary btn-lg')}${quoteBtn(t.nav.consult, '', '', 'btn-outline btn-lg')}</div>
        <p class="intro__contact">${esc(h.hero.callLine)} <a href="tel:${config.contact.phone}">${esc(config.contact.phoneDisplay)}</a></p>
      </div>
    </div>
    <form class="finder" data-finder aria-label="${esc(h.finder.label)}">
      <label class="finder__field">${icon('desk')}<span><small>${esc(h.finder.need)}</small>
        <select name="need">${PRODUCTS.map((k) => `<option value="${k}">${esc(t.nav[k])}</option>`).join('')}</select></span></label>
      ${branches.length > 1 ? `<label class="finder__field">${icon('pin')}<span><small>${esc(h.finder.branch)}</small>
        <select name="branch">${branches.map((b) => `<option value="${b.key}">${esc(t.pages[b.key].name.replace(/^Cobi Work\s*[–-]?\s*/, ''))}</option>`).join('')}</select></span></label>` : `<input type="hidden" name="branch" value="location">`}
      <label class="finder__field">${icon('user')}<span><small>${esc(h.finder.size)}</small>
        <select name="size">${t.form.teamOptions.map((o, i) => `<option value="${TEAM_OPTS[i]}">${esc(o)}</option>`).join('')}</select></span></label>
      <button class="btn btn-primary btn-lg" type="submit"><span>${esc(h.finder.go)}</span></button>
    </form>
  </div>
</section>`;
}

/* ---------------------------------------------------------------- TRANG CHỦ (bố cục theo The Executive Centre)
   tab không gian làm việc -> 2 thẻ phòng họp & sự kiện -> hàng con số -> băng chuyền ảnh -> ảnh trái/chữ phải -> bài viết */
const WORK_TABS = ['office', 'coworking', 'daypass'];
export function workTabs(ctx) {
  const { t, lang } = ctx;
  const S = t.pages.home.sections;
  return `<div class="wtabs" data-wtabs>
  <div class="wtabs__list" role="tablist">${WORK_TABS.map((k, i) => `<button type="button" role="tab" id="wt-${k}" aria-controls="wp-${k}" aria-selected="${i === 0}"${i ? ' tabindex="-1"' : ''}>${esc(t.nav[k])}</button>`).join('')}</div>
  ${WORK_TABS.map((k, i) => {
    const p = t.pages[k];
    return `<div class="wtabs__panel" role="tabpanel" id="wp-${k}" aria-labelledby="wt-${k}"${i ? ' hidden' : ''}>
    <figure class="wtabs__img">${img(PRODUCT_IMG[k], t.products[k].name, { sizes: '(min-width: 960px) 56vw, 100vw' })}<figcaption>${esc(t.products[k].name)} · Cobi Tower</figcaption></figure>
    <div class="wtabs__text">
      <h3>${esc(p.h1)}</h3>
      <p>${rich(p.sub)}</p>
      <ul class="ticks">${p.includes.slice(0, 3).map((x) => `<li>${icon('check')}<span>${esc(x.t)}</span></li>`).join('')}</ul>
      <p class="wtabs__price">${esc(price(ctx, k))}</p>
      <a class="link-arrow" href="${path(k, lang)}">${esc(S.learnMore.replace('{x}', t.nav[k]))} ${icon('chevronRight')}</a>
    </div>
  </div>`;
  }).join('')}
</div>`;
}

export function meetCards(ctx) {
  const { t, lang } = ctx;
  const inc = t.pages.meeting.includes;
  const card = (image, title, text, href) => `<a class="mcard" href="${href}">${img(image, title, { sizes: '(min-width: 960px) 50vw, 100vw' })}<span class="mcard__text"><strong>${esc(title)}</strong><span>${esc(text)}</span></span></a>`;
  return `<div class="mcards">${card('meeting-room', inc[1].t, inc[1].d, path('meeting', lang))}${card('event-1', inc[2].t, inc[2].d, path('meeting', lang))}</div>`;
}

/** Băng khách hàng ở trang chủ (kiểu "Our Members" của TEC). Danh sách + logo sửa ở admin (Nội dung trang > Trang chủ);
 *  chưa nhập thì dùng CLIENTS. Khách chưa có logo hiện tên dạng chữ. */
export function members(ctx) {
  const S = ctx.t.pages.home.sections;
  const list = ctx.t.clients?.length ? ctx.t.clients : CLIENTS.map((name) => ({ name }));
  return `<div class="members">
  ${S.membersText ? `<p class="members__text">${esc(S.membersText)}</p>` : ''}
  <ul class="members__list">${list.map((c) => `<li>${c.logo ? `<img src="${esc(c.logo)}" alt="${esc(c.name)}" loading="lazy" decoding="async">` : `<span>${esc(c.name)}</span>`}</li>`).join('')}</ul>
</div>`;
}

/** Ô tìm không gian dưới hiệu ứng mở đầu (kiểu ô tìm kiếm của TEC): loại không gian + quy mô -> trang dịch vụ,
 *  quy mô được điền sẵn vào form báo giá ở trang đó (?size=). Xử lý gửi ở main.js (data-finder). */
export function finder(ctx) {
  const { t } = ctx;
  const F = t.pages.home.finder;
  const branches = BRANCHES.filter((b) => b.key !== 'longhau' || t.pages.longhau.published);
  return `<form class="finder" data-finder aria-label="${esc(F.label)}">
  <label class="finder__field"><span>${esc(F.need)}</span>
    <select name="need">${PRODUCTS.map((k) => `<option value="${k}">${esc(t.nav[k])}</option>`).join('')}</select></label>
  ${branches.length > 1 ? `<label class="finder__field"><span>${esc(F.branch)}</span>
    <select name="branch">${branches.map((b) => `<option value="${b.key}">${esc(t.pages[b.key].name)}</option>`).join('')}</select></label>` : '<input type="hidden" name="branch" value="location">'}
  <label class="finder__field"><span>${esc(F.size)}</span>
    <select name="size">${t.form.teamOptions.map((o, k) => `<option value="${TEAM_OPTS[k]}">${esc(o)}</option>`).join('')}</select></label>
  <button type="submit" class="btn btn-primary">${icon('search')}<span>${esc(F.go)}</span></button>
</form>`;
}

export function statRow(ctx) {
  const f = ctx.t.pages.home.hero.facts || [];
  return `<ul class="stats">${f.map((x) => `<li><strong>${esc(x.v)}</strong><span>${esc(x.l)}</span></li>`).join('')}</ul>`;
}

export function spaceCarousel(ctx) {
  const { t } = ctx;
  const h = t.pages.home;
  const items = [
    ['hero', h.portal.cardAlt], ['difference', h.hero.caption], ['private-office', t.products.office.name],
    ['hot-desk', t.nav.coworking], ['meeting-room', t.nav.meeting], ['event-1', t.pages.meeting.includes[2].t],
  ];
  const A = t.common.a11y;
  return `<div class="scar" data-scar>
  <ul class="scar__track">${items.map(([k, label]) => `<li class="scar__item">${img(k, label, { sizes: '(min-width: 1100px) 31vw, (min-width: 640px) 46vw, 82vw' })}<span>${esc(label)}</span></li>`).join('')}</ul>
  <button type="button" class="scar__nav scar__nav--prev" data-scar-prev aria-label="${esc(A.prev)}">${icon('chevronRight')}</button>
  <button type="button" class="scar__nav scar__nav--next" data-scar-next aria-label="${esc(A.next)}">${icon('chevronRight')}</button>
</div>`;
}

/** Thang cam kết: theo giờ -> theo ngày -> theo tháng -> dài hạn (đây là một trình tự thật nên dùng đường kẻ có mốc) */
const LADDER = ['meeting', 'daypass', 'coworking', 'office'];
export function ladder(ctx) {
  const { t, lang } = ctx;
  const L = t.pages.home.ladder;
  return `<ol class="ladder">${LADDER.map((k) => `<li class="ladder__step">
    <span class="ladder__unit">${esc(L.items[k].unit)}</span>
    <a class="ladder__card" href="${path(k, lang)}">
      <span class="ladder__img">${img(PRODUCT_IMG[k], t.nav[k], { sizes: '(min-width: 1100px) 24vw, (min-width: 640px) 50vw, 100vw' })}</span>
      <h3>${esc(t.nav[k])}</h3>
      <p>${esc(L.items[k].d)}</p>
      <span class="ladder__price">${esc(price(ctx, k))}</span>
      <span class="ladder__more">${esc(L.more)} ${icon('chevronRight')}</span>
    </a>
  </li>`).join('')}</ol>`;
}

/** Dải bằng chứng: 1 ảnh thật + 1 câu có tên sự kiện thật + link về trang chứa đầy đủ */
export function proofBand(ctx, { image, title, text, link }) {
  return `<section class="proof"><div class="container proof__grid">
    <div class="proof__img">${img(image, title, { sizes: '(min-width: 960px) 50vw, 100vw' })}</div>
    <div class="proof__text"><h2>${esc(title)}</h2><p>${rich(text)}</p>${link || ''}</div>
  </div></section>`;
}

/** Bước tiếp theo (cuối trang): mỗi trang truyền tiêu đề, lời và nút riêng — không có câu chữ mặc định */
export function nextStep(ctx, { title, text, ctas = [], tone = '' }) {
  return `<section class="next${tone ? ` next--${tone}` : ''}"><div class="container next__grid">
    <div><h2>${esc(title)}</h2>${text ? `<p>${rich(text)}</p>` : ''}</div>
    ${ctas.length ? `<div class="btn-row">${ctas.join('')}</div>` : ''}
  </div></section>`;
}

/** Bảng chỉ dẫn tòa nhà (như bảng ở sảnh): vị trí · tên · loại — dữ liệu từ neighborhood.places */
export function directory(ctx) {
  const n = ctx.t.neighborhood;
  return `<div class="directory">
    <div class="directory__head" aria-hidden="true"><span>${esc(n.cols[0])}</span><span>${esc(n.cols[1])}</span><span>${esc(n.cols[2])}</span></div>
    <ul>${n.places.map((p) => `<li><span class="directory__where">${esc(p.where)}</span><strong>${esc(p.name)}</strong><span class="directory__cat">${esc(p.cat)}</span></li>`).join('')}</ul>
  </div>`;
}

export function statsStrip(stats) {
  return `<section class="stats-strip"><div class="container"><dl class="stats">${stats
    .map((s) => `<div class="stat reveal"><dt>${esc(s.l)}</dt><dd>${esc(s.v)}</dd></div>`).join('')}</dl></div></section>`;
}

export function solutionCards(ctx) {
  const { t, lang } = ctx;
  return `<div class="sol-cards">${PRODUCTS.map((k) => `<a class="sol-card reveal" href="${path(k, lang)}">
    <div class="sol-card__img">${img(PRODUCT_IMG[k], t.products[k].name, { sizes: '(min-width: 1100px) 25vw, (min-width: 640px) 50vw, 100vw' })}<span class="sol-card__icon">${icon(PRODUCT_ICON[k])}</span></div>
    <div class="sol-card__body">
      <h3>${esc(t.products[k].name)}</h3>
      <p>${esc(t.products[k].short)}</p>
      <div class="sol-card__foot"><strong>${esc(price(ctx, k))}</strong></div>
    </div>
  </a>`).join('')}</div>`;
}

export function dayStory(ctx) {
  const d = ctx.t.pages.home.day;
  return `<section class="day" data-day>
    <div class="container">
      ${secTitle(d.title, d.sub)}
      <div class="day__grid">
        <div class="day__media" aria-hidden="true">${d.items.map((it, i) => `<div class="day__shot${i === 0 ? ' is-active' : ''}" data-day-shot="${i}">${img(it.img, '', { sizes: '(min-width: 960px) 50vw, 100vw' })}</div>`).join('')}
          <span class="day__clock" data-day-clock>${esc(d.items[0].time)}</span>
        </div>
        <ol class="day__steps">${d.items.map((it, i) => `<li class="day__step${i === 0 ? ' is-active' : ''}" data-day-step="${i}">
          <div class="day__shot-m">${img(it.img, it.t, { sizes: '100vw' })}</div>
          <time>${esc(it.time)}</time><h3>${esc(it.t)}</h3><p>${esc(it.d)}</p></li>`).join('')}</ol>
      </div>
    </div>
  </section>`;
}

// ---------------------------------------------------------------- blocks
const WHY_ICONS = ['globe', 'grow', 'key'];
export function iconColumns(items, icons = WHY_ICONS) {
  return `<div class="icon-cols">${items.map((it, i) => `<div class="icon-col reveal">${icon(icons[i] || 'checkCircle', 'icon icon-lg')}<h3>${esc(it.t)}</h3><p>${esc(it.d)}</p></div>`).join('')}</div>`;
}

export const branchAddress = (ctx, key) =>
  key === 'location' ? addrLine(ctx.lang) : ctx.t.pages[key].address;

export function locationCard(ctx, b) {
  const { t, lang } = ctx;
  const name = t.pages[b.key].name;
  const cover = (b.key === 'longhau' && t.pages.longhau.gallery?.[0]) || b.img;
  return `<a class="loc-card reveal" href="${path(b.key, lang)}" data-city="${b.city}">
    <div class="loc-card__img">${img(cover, name, { sizes: '(min-width: 760px) 380px, 100vw' })}</div>
    <div class="loc-card__body">
      <h3>${esc(name)}</h3>
      <p>${icon('pin')}<span>${esc(branchAddress(ctx, b.key))}</span></p>
      <ul class="tags">${b.key === 'location' || t.pages.longhau.published ? PRODUCTS.map((k) => `<li>${esc(t.nav[k])}</li>`).join('') : `<li class="tag--soon">${esc(t.pages.longhau.hours)}</li>`}</ul>
    </div>
  </a>`;
}

export function solutionsList(ctx) {
  const { t, lang } = ctx;
  return `<div class="sol-list">${PRODUCTS.map((k) => `<a class="sol-row" href="${path(k, lang)}">
    <span class="sol-row__icon">${icon(PRODUCT_ICON[k], 'icon icon-lg')}</span>
    <span class="sol-row__body"><strong>${esc(t.products[k].name)}</strong><span>${esc(price(ctx, k))}</span></span>
    ${icon('chevronRight', 'icon sol-row__chev')}
  </a>`).join('')}</div>`;
}

export function checkGrid(items) {
  return `<div class="check-grid">${items.map((it) => `<div class="check-item reveal">${icon('checkCircle')}<div><h3>${esc(it.t)}</h3><p>${esc(it.d)}</p></div></div>`).join('')}</div>`;
}

export function trusted(ctx, title = ctx.t.common.trustedTitle) {
  return `<section class="trusted"><div class="container">
    ${secTitle(title)}
    <ul class="trusted__list">${CLIENTS.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
  </div></section>`;
}

export function faqList(items, { openFirst = false } = {}) {
  return `<div class="faq">${items
    .map((f, i) => `<details class="faq-item"${openFirst && i === 0 ? ' open' : ''}><summary><span>${esc(f.q)}</span>${icon('chevron')}</summary><div class="faq-answer"><p>${esc(f.a)}</p></div></details>`)
    .join('')}</div>`;
}

export function faqSection(ctx, items, { title, eyebrow } = {}) {
  return `<section class="section"><div class="container container-md">
    ${secTitle(title || ctx.t.common.faqTitle, '', { eyebrow })}
    ${faqList(items, { openFirst: true })}
  </div></section>`;
}

export function includesGrid(items) {
  return `<div class="inc-grid">${items.map((it) => `<div class="inc reveal"><div class="inc__head">${icon(it.icon, 'icon icon-md')}<h3>${esc(it.t)}</h3></div><p>${esc(it.d)}</p></div>`).join('')}</div>`;
}

/** Thẻ dọc (trang giải pháp): ảnh trên, nội dung dưới, nút "Khám phá ngay" */
export function typeCards(ctx, key) {
  const items = ctx.t.offerings[key];
  return `<div class="type-cards type-cards--${items.length}">${items.map((o, i) => `<article class="type-card reveal">
    <div class="type-card__img">${img(o.img, o.title, { sizes: '(min-width: 960px) 33vw, 100vw' })}</div>
    <div class="type-card__body">
      <h3>${esc(o.title)}</h3>
      <p class="type-card__size">${icon('user')}${esc(o.size)}</p>
      <p>${esc(o.desc)}</p>
      ${checklist(o.bullets, 'checklist--dots')}
      ${key === 'meeting' || key === 'daypass'
    ? `<a class="btn btn-outline btn-block" href="#form">${esc(ctx.t.common.askAvailability)}</a>`
    : quoteBtn(ctx.t.nav.consult, key, String(DEFAULT_SIZE[key][i] || 1), 'btn-outline btn-block')}
    </div>
  </article>`).join('')}</div>`;
}

/** Thẻ ngang (trang địa điểm): ảnh trái, nội dung phải, bộ đếm quy mô + nút Báo giá */
export function offeringRows(ctx, key) {
  const { t } = ctx;
  return t.offerings[key].map((o, i) => {
    const n = DEFAULT_SIZE[key][i] || 1;
    return `<article class="offer reveal">
      <div class="offer__img">${img(o.img, o.title, { sizes: '(min-width: 960px) 320px, 100vw' })}</div>
      <div class="offer__body">
        <div class="offer__top"><h3>${esc(o.title)}</h3><span class="offer__size">${icon('user')}${esc(o.size)}</span></div>
        <p>${esc(o.desc)}</p>
        ${checklist(o.bullets, 'checklist--dots')}
        <div class="offer__foot">
          <div class="stepper" data-stepper>${icon('user')}<span>${esc(t.common.teamSize)}</span>
            <button type="button" data-step="-1" aria-label="${esc(t.common.a11y.less)}">${icon('minus')}</button>
            <output>${n}</output>
            <button type="button" data-step="1" aria-label="${esc(t.common.a11y.more)}">${icon('plus')}</button>
          </div>
          ${quoteBtn(t.nav.consult, key, String(n), 'btn-primary btn-caps btn-sm')}
        </div>
      </div>
    </article>`;
  }).join('');
}

export function startBlock(ctx, { image, title, steps, cta }) {
  return `<section class="section"><div class="container">
    ${secTitle(title)}
    <div class="start">
      <div class="start__img reveal">${img(image, title, { sizes: '(min-width: 960px) 45vw, 100vw' })}</div>
      <div class="start__steps">
        ${steps.map((s) => `<div class="start__step reveal"><span class="start__icon">${icon(s.icon)}</span><div><h3>${esc(s.t)}</h3><p>${esc(s.d)}</p></div></div>`).join('')}
        ${cta}
      </div>
    </div>
  </div></section>`;
}

export function compareTable(ctx, c) {
  return `<div class="cmp">
    <div class="cmp__head"><span></span><div class="cmp__us-h">${logo('dark', 'cmp__logo')}<strong>${esc(c.us)}</strong></div><div class="cmp__them-h"><strong>${esc(c.them)}</strong></div></div>
    ${c.rows.map((r, i) => `<div class="cmp__row${i === c.rows.length - 1 ? ' cmp__row--last' : ''}"><div class="cmp__q">${esc(r[0])}</div><div class="cmp__us">${esc(r[1])}</div><div class="cmp__them">${esc(r[2])}</div></div>`).join('')}
  </div>`;
}

export function gallery(ctx, images = GALLERY) {
  const n = images.length;
  const label = ctx.t.common.viewAllPhotos.replace('{n}', n);
  const data = images.map((g) => imgSrc(g, 1600)).join('|');
  const A = ctx.t.common.a11y;
  const lbl = (i) => ` aria-label="${esc(A.photo.replace('{n}', i + 1).replace('{total}', n))}"`;
  return `<div class="gal" data-gallery="${data}">
    <button type="button" class="gal__main" data-open="0"${lbl(0)}>${img(images[0], '', { eager: true, sizes: '(min-width: 900px) 60vw, 100vw' })}</button>
    <button type="button" class="gal__side" data-open="1"${lbl(1)}>${img(images[1], '', { eager: true, sizes: '(min-width: 900px) 40vw, 50vw' })}</button>
    <button type="button" class="gal__side gal__more" data-open="2"${lbl(2)}>${img(images[2], '', { eager: true, sizes: '(min-width: 900px) 40vw, 50vw' })}<span>${icon('images')}${esc(label)}</span></button>
  </div>`;
}

export function amenitiesList(ctx, visible = 6) {
  const a = ctx.t.amenities;
  return `<div class="amen" data-amen>
    <ul>${AMENITIES.map((k, i) => `<li${i >= visible ? ' class="amen__extra" hidden' : ''}>${icon(k)}<span>${esc(a[k])}</span></li>`).join('')}</ul>
    <button type="button" class="amen__toggle" data-amen-toggle data-more="${esc(ctx.t.common.viewAllAmenities)}" data-less="${esc(ctx.t.common.viewLess)}"><span>${esc(ctx.t.common.viewAllAmenities)}</span> ${icon('chevron')}</button>
  </div>`;
}

export function testimonials(ctx, pick) {
  const all = ctx.t.testimonials || [];
  const list = pick ? pick.map((i) => all[i]).filter(Boolean) : all;
  if (!list.length) return '';
  return `<div class="testi${list.length === 1 ? ' testi--one' : ''}">${list.map((q) => `<figure class="testi__card reveal">
    <blockquote>“${esc(q.quote)}”</blockquote>
    <figcaption><span class="testi__avatar">${esc(q.name.replace(/^(Mr|Ms)\.\s*/, '').charAt(0))}</span><span><strong>${esc(q.name)}</strong><small>${esc(q.role)}</small></span></figcaption>
  </figure>`).join('')}</div>`;
}

export function eventsGrid(ctx) {
  return `<div class="events">${ctx.t.events.map((e, i) => `<article class="event reveal">
    <div class="event__img">${img(e.image || `event-${i + 1}`, e.title, { sizes: '(min-width: 900px) 33vw, 100vw' })}</div>
    <div class="event__body"><time>${esc(e.date)}</time><h3>${esc(e.title)}</h3></div>
  </article>`).join('')}</div>`;
}

export function placesGrid(ctx) {
  const n = ctx.t.neighborhood;
  return `<div class="places">${n.places.map((p, i) => `<figure class="place reveal">${img(PLACE_IMG[i], p.name, { sizes: '(min-width: 900px) 33vw, 100vw' })}
    <figcaption><small><span>${esc(p.cat)}</span><span>${esc(p.where)}</span></small><strong>${esc(p.name)}</strong></figcaption></figure>`).join('')}</div>`;
}

export function mapEmbed(ctx, cls = '', src = '') {
  const a = config.address;
  return `<div class="map ${cls}"><iframe src="${esc(src || a.mapsEmbed)}" title="Google Maps" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></div>`;
}

// ---------------------------------------------------------------- forms
const TIME_SLOTS = Array.from({ length: 21 }, (_, i) => `${String(8 + Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`);
export const TEAM_VALUES = ['1', '2-5', '6-15', '16-30', '30+'];
const VALUES = {
  duration: ['1h', '2h', 'half-day', 'full-day'],
  purpose: ['meeting', 'seminar', 'training', 'interview', 'event', 'other'],
};

const FORM_LAYOUT = {
  tour:    { rows: [['name', 'phone'], ['email', 'teamSize'], ['branch', 'interest'], ['date', 'time'], ['message']], req: ['name', 'phone', 'date'] },
  quote:   { rows: [['name', 'phone'], ['email', 'company'], ['branch', 'interest'], ['teamSize'], ['message']], req: ['name', 'phone'] },
  meeting: { rows: [['name', 'phone'], ['email', 'company'], ['date', 'time'], ['duration', 'attendees'], ['purpose'], ['message']], req: ['name', 'phone', 'date'] },
  daypass: { rows: [['name', 'phone'], ['email', 'date']], req: ['name', 'phone', 'date'] },
  contact: { rows: [['name', 'phone'], ['email', 'company'], ['branch', 'interest'], ['message']], req: ['name', 'phone'] },
};

function field(ctx, type, name, required) {
  const f = ctx.t.form;
  const id = `${type}-${name}`;
  const star = required ? ' <span class="req" aria-hidden="true">*</span>' : '';
  const req = required ? ' required' : '';
  const lbl = (txt) => `<label for="${id}">${esc(txt)}${star}</label>`;
  const select = (txt, opts) =>
    `<div class="field">${lbl(txt)}<select id="${id}" name="${name}"${req}><option value="">—</option>${opts
      .map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join('')}</select></div>`;
  switch (name) {
    case 'name': return `<div class="field">${lbl(f.name)}<input id="${id}" name="name" type="text" autocomplete="name"${req}></div>`;
    case 'phone': return `<div class="field">${lbl(f.phone)}<input id="${id}" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+84 …"${req}></div>`;
    case 'email': return `<div class="field">${lbl(f.email)}<input id="${id}" name="email" type="email" autocomplete="email"${req}></div>`;
    case 'company': return `<div class="field">${lbl(f.company)}<input id="${id}" name="company" type="text" autocomplete="organization"></div>`;
    case 'date': return `<div class="field">${lbl(f.date)}<input id="${id}" name="date" type="date" data-min-today${req}></div>`;
    case 'time': return select(f.time, TIME_SLOTS.map((s) => [s, s]));
    case 'attendees': return `<div class="field">${lbl(f.attendees)}<input id="${id}" name="attendees" type="number" min="1" max="500" inputmode="numeric"${req}></div>`;
    case 'teamSize': return select(f.teamSize, TEAM_VALUES.map((v, i) => [v, f.teamOptions[i]]));
    case 'duration': return select(f.duration, VALUES.duration.map((v, i) => [v, f.durationOptions[i]]));
    case 'purpose': return select(f.purpose, VALUES.purpose.map((v, i) => [v, f.purposeOptions[i]]));
    case 'interest': return select(f.interest, [...PRODUCTS.map((k) => [k, ctx.t.products[k].name]), ['other', f.other]]);
    case 'branch': return select(f.branch, BRANCHES.map((b) => [b.id, ctx.t.pages[b.key].name]));
    case 'message': return `<div class="field">${lbl(f.message)}<textarea id="${id}" name="message" rows="3"></textarea></div>`;
    default: return '';
  }
}

// Ô hiện sẵn cho từng form; các ô không bắt buộc còn lại nằm trong mục "Thêm chi tiết" thu gọn
const FORM_PRIMARY = {
  tour: ['name', 'phone', 'branch', 'date'],
  quote: ['name', 'phone', 'interest', 'teamSize'],
  meeting: ['name', 'phone', 'date', 'attendees'],
};
const FULL_WIDTH = ['message', 'purpose'];
function toRows(names) {
  const rows = [];
  let cur = [];
  names.forEach((n) => {
    if (FULL_WIDTH.includes(n)) { if (cur.length) rows.push(cur); rows.push([n]); cur = []; return; }
    cur.push(n);
    if (cur.length === 2) { rows.push(cur); cur = []; }
  });
  if (cur.length) rows.push(cur);
  return rows;
}

export function leadForm(ctx, type) {
  const f = ctx.t.form;
  const layout = FORM_LAYOUT[type];
  const consent = esc(f.consent).replace('{link}', `<a href="${path('privacy', ctx.lang)}">${esc(f.privacyLink)}</a>`);
  return `<form class="lead-form" data-lead-form="${type}" novalidate>
    <input type="hidden" name="form_type" value="${type}">
    <input type="hidden" name="lang" value="${ctx.lang}">
    <div class="hp" aria-hidden="true"><label>Website<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
    ${(() => {
      const rowHtml = (r) => `<div class="field-row cols-${r.length}">${r.map((n) => field(ctx, type, n, layout.req.includes(n))).join('')}</div>`;
      const primary = FORM_PRIMARY[type];
      if (!primary) return layout.rows.map(rowHtml).join('');
      const extra = layout.rows.flat().filter((n) => !primary.includes(n));
      return toRows(primary).map(rowHtml).join('')
        + (extra.length ? `<details class="form-more"><summary>${esc(f.moreDetails)}${icon('chevron')}</summary><div class="form-more__body">${toRows(extra).map(rowHtml).join('')}</div></details>` : '');
    })()}
    <button type="submit" class="btn btn-primary btn-block btn-caps" data-label="${esc(f.submit)}" data-sending="${esc(f.sending)}">${esc(f.submit)}</button>
    <p class="form-consent">${consent}</p>
    <p class="form-error" role="alert" hidden>${esc(f.error)}</p>
  </form>`;
}

/** Khối form có tiêu đề (cuối trang phòng họp / vé ngày) */
export function formBlock(ctx, type) {
  const f = ctx.t.form;
  return `<section class="section section--tint" id="form"><div class="container container-md">
    ${secTitle(f.titles[type], f.subs[type])}
    <div class="form-card">${leadForm(ctx, type)}</div>
  </div></section>`;
}

/** Popup báo giá + xem ảnh, dùng chung toàn site */
export function modals(ctx) {
  const f = ctx.t.form;
  return `<dialog class="modal" id="quote-modal" aria-labelledby="quote-title">
    <div class="modal__box">
      <button type="button" class="modal__close" data-close aria-label="${esc(ctx.t.common.close)}">${icon('x')}</button>
      <h2 id="quote-title">${esc(f.titles.quote)}</h2>
      <p class="modal__sub">${esc(f.subs.quote)}</p>
      ${leadForm(ctx, 'quote')}
    </div>
  </dialog>
  <dialog class="modal modal--tour" id="tour-modal" aria-label="${esc(ctx.t.common.tour360)}">
    <button type="button" class="modal__close" data-close aria-label="${esc(ctx.t.common.close)}">${icon('x')}</button>
    <div class="tour-frame" data-tour-frame></div>
  </dialog>
  <dialog class="modal modal--gallery" id="gallery-modal" aria-label="${esc(ctx.t.common.a11y.gallery)}">
    <button type="button" class="modal__close" data-close aria-label="${esc(ctx.t.common.close)}">${icon('x')}</button>
    <button type="button" class="gal-nav gal-nav--prev" data-gal="-1" aria-label="${esc(ctx.t.common.a11y.prev)}">${icon('chevronRight')}</button>
    <img alt="" data-gal-img>
    <button type="button" class="gal-nav gal-nav--next" data-gal="1" aria-label="${esc(ctx.t.common.a11y.next)}">${icon('chevronRight')}</button>
    <p class="gal-count" data-gal-count></p>
  </dialog>`;
}

// ---------------------------------------------------------------- blog
export const fmtDate = (lang, d) =>
  new Date(d).toLocaleDateString({ vi: 'vi-VN', en: 'en-GB', ko: 'ko-KR', zh: 'zh-CN' }[lang] || 'en-GB', { year: 'numeric', month: 'long', day: 'numeric' });

export function postCard(ctx, post, { featured = false } = {}) {
  const b = ctx.t.pages.blog;
  return `<a class="post-card${featured ? ' post-card--featured' : ''} reveal" href="${post.url}" data-cat="${esc(post.category || '')}">
    <div class="post-card__img">${img(post.cover || 'hero', post.title, { sizes: featured ? '(min-width: 960px) 60vw, 100vw' : '(min-width: 960px) 33vw, 100vw' })}</div>
    <div class="post-card__body">
      ${post.category && b.categories[post.category] ? `<span class="post-cat">${esc(b.categories[post.category])}</span>` : ''}
      <p class="post-meta"><time datetime="${post.date}">${esc(fmtDate(ctx.lang, post.date))}</time><span>${post.readMin} ${esc(b.minRead)}</span></p>
      <h3>${esc(post.title)}</h3>
      ${post.excerpt ? `<p>${esc(post.excerpt)}</p>` : ''}
      <span class="post-card__more">${esc(b.readMore)}</span>
    </div>
  </a>`;
}

// ---------------------------------------------------------------- tour 360°
/** Nút mở tour 360°: nhận link nhúng (Kuula, Matterport, Google Street View…) hoặc ảnh panorama 360 (.jpg/.webp) */
export function tourButton(ctx, src) {
  if (!src) return '';
  return `<button type="button" class="btn btn-primary tour-btn" data-tour360="${esc(src)}">${icon('globe')}<span>${esc(ctx.t.common.tour360)}</span></button>`;
}
