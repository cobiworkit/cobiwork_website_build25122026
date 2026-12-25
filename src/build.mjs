// Build toàn bộ website tĩnh vào thư mục dist/
//   node src/build.mjs
import fs from 'node:fs';
import nodePath from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { marked } from 'marked';
import yaml from 'js-yaml';
import config from '../site.config.mjs';
import { routes, absUrl, outFile, noindexPages, path } from './routes.mjs';
import { pages, notFound, blogPost } from './pages.mjs';
import { landingPage, landingPath } from './landing.mjs';
import { vnd } from './components.mjs';

const ROOT = nodePath.resolve(nodePath.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = nodePath.join(ROOT, 'dist');

const dicts = {};
for (const l of config.languages) dicts[l] = (await import(`./i18n/${l}.mjs`)).default;

{
  const hard = config.languages.flatMap((l) => (JSON.stringify(dicts[l]).match(/99[.,]?000|\$105|\$17\b|105 ?美元|17 ?美元/g) || []).map((m) => `${l}:${m}`));
  if (hard.length) console.warn(`⚠ Còn ${hard.length} giá ghi cứng trong src/i18n (dùng mã {dayPass}/{hotDesk}/{meeting}):`, [...new Set(hard)]);
}

// ---- kiểm tra bản dịch thiếu key so với tiếng Việt
function shape(o, prefix = '') {
  if (Array.isArray(o)) return [`${prefix}[${o.length}]`, ...o.flatMap((v, i) => shape(v, `${prefix}[${i}]`))];
  if (o && typeof o === 'object') return Object.entries(o).flatMap(([k, v]) => shape(v, prefix ? `${prefix}.${k}` : k));
  return [prefix];
}
const ref = new Set(shape(dicts[config.defaultLang]));
let problems = 0;
for (const l of config.languages) {
  const s = new Set(shape(dicts[l]));
  const missing = [...ref].filter((k) => !s.has(k));
  const extra = [...s].filter((k) => !ref.has(k));
  if (missing.length || extra.length) {
    problems++;
    console.warn(`⚠ ${l}: thiếu ${missing.length} key, thừa ${extra.length} key`, missing.slice(0, 10), extra.slice(0, 10));
  }
}

// ---- key còn thiếu ở bản dịch: tạm lấy tiếng Việt (đã cảnh báo ở trên) để trang không vỡ
function fillMissing(base, over) {
  if (Array.isArray(base)) return Array.isArray(over) ? over : base;
  if (base && typeof base === 'object') {
    const out = { ...(over && typeof over === 'object' ? over : {}) };
    for (const [k, v] of Object.entries(base)) out[k] = k in out ? fillMissing(v, out[k]) : v;
    return out;
  }
  return over === undefined ? base : over;
}
for (const l of config.languages) if (l !== config.defaultLang) dicts[l] = fillMissing(dicts[config.defaultLang], dicts[l]);

// ---- nội dung admin sửa qua CMS (content/data/<lang>.json) ghi đè lên bản trong code
for (const l of config.languages) {
  const f = nodePath.join(ROOT, 'content/data', `${l}.json`);
  if (!fs.existsSync(f)) continue;
  const d = JSON.parse(fs.readFileSync(f, 'utf8'));
  const t = dicts[l];
  if (Array.isArray(d.faq) && d.faq.length) t.faqGeneral = d.faq;
  if (Array.isArray(d.events) && d.events.length) t.events = d.events;
  if (Array.isArray(d.testimonials) && d.testimonials.length) t.testimonials = d.testimonials;
  if (d.location) Object.assign(t.pages.location, d.location);
  if (d.longhau) Object.assign(t.pages.longhau, d.longhau);
  if (Array.isArray(d.stats) && d.stats.length) t.pages.home.stats = d.stats;
  if (d.values?.items?.length) t.values = { ...t.values, ...d.values };
  if (d.seo && typeof d.seo === 'object') t.seoOverrides = d.seo;
  // tab "Trang chủ" trong admin: hàng con số, tiêu đề khối, khách hàng tiêu biểu (ô trống = giữ mặc định)
  if (d.home) {
    const h = t.pages.home;
    if (Array.isArray(d.home.facts) && d.home.facts.length) h.hero.facts = d.home.facts;
    for (const [k, v] of Object.entries(d.home.sections || {})) if (v) h.sections[k] = v;
    if (Array.isArray(d.home.clients) && d.home.clients.length) t.clients = d.home.clients;
  }
}

// ---- giá: câu chữ chỉ chứa mã {dayPass} {dayPassK} {hotDesk} {meeting}; số thật lấy từ config.pricing
//      (admin sửa giá một chỗ là mọi câu chữ, tiêu đề, FAQ cùng đổi theo)
function priceTokens(lang) {
  const p = config.pricing || {};
  const none = dicts[lang].common.contactForPrice;
  return {
    dayPass: p.dayPassVnd ? vnd(lang, p.dayPassVnd) : none,
    dayPassK: p.dayPassVnd ? `${Math.round(p.dayPassVnd / 1000)}K` : none,
    hotDesk: p.hotDeskUsdMonth ? `$${p.hotDeskUsdMonth}` : none,
    meeting: p.meetingRoomUsdFrom ? `$${p.meetingRoomUsdFrom}` : none,
  };
}
function fillTokens(o, tok) {
  if (typeof o === 'string') return o.replace(/\{(dayPass|dayPassK|hotDesk|meeting)\}/g, (_, k) => tok[k]);
  if (Array.isArray(o)) return o.map((v) => fillTokens(v, tok));
  if (o && typeof o === 'object') return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, fillTokens(v, tok)]));
  return o;
}
for (const l of config.languages) dicts[l] = fillTokens(dicts[l], priceTokens(l));

// ---- bài viết blog: content/blog/<lang>/<slug>.md (front matter YAML + Markdown)
function loadPosts(lang) {
  const dir = nodePath.join(ROOT, 'content/blog', lang);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => f.endsWith('.md')).map((f) => {
    const raw = fs.readFileSync(nodePath.join(dir, f), 'utf8');
    const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
    const fm = m ? yaml.load(m[1]) || {} : {};
    const md = m ? m[2] : raw;
    const slug = f.replace(/\.md$/, '');
    const date = fm.date instanceof Date ? fm.date.toISOString().slice(0, 10) : String(fm.date || '').slice(0, 10) || '1970-01-01';
    const words = md.split(/\s+/).filter(Boolean).length;
    return {
      slug, lang, date, draft: !!fm.draft,
      title: fm.title || slug, excerpt: fm.excerpt || '', cover: fm.cover || '', tags: fm.tags || [], category: fm.category || '',
      metaTitle: fm.metaTitle || '', metaDescription: fm.metaDescription || '', noindex: !!fm.noindex,
      html: marked.parse(md), readMin: Math.max(1, Math.round(words / 220)),
      url: `${path('blog', lang)}${slug}/`,
    };
  }).filter((p) => !p.draft).sort((a, b) => b.date.localeCompare(a.date));
}
const posts = Object.fromEntries(config.languages.map((l) => [l, loadPosts(l)]));

// ---- landing page: content/landing/<lang>/<slug>.json
function loadLanding(lang) {
  const dir = nodePath.join(ROOT, 'content/landing', lang);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(fs.readFileSync(nodePath.join(dir, f), 'utf8'))).filter((lp) => lp.slug && lp.title);
}
const landing = Object.fromEntries(config.languages.map((l) => [l, loadLanding(l)]));

// ---- dọn dist và copy assets
fs.mkdirSync(DIST, { recursive: true });
for (const f of fs.readdirSync(DIST)) fs.rmSync(nodePath.join(DIST, f), { recursive: true, force: true });
const copy = (from, to) => fs.cpSync(nodePath.join(ROOT, from), nodePath.join(DIST, to), { recursive: true });
copy('assets/css', 'assets/css');
copy('assets/js', 'assets/js');
if (fs.existsSync(nodePath.join(ROOT, 'assets/img/opt'))) copy('assets/img/opt', 'assets/img/opt');
fs.rmSync(nodePath.join(DIST, 'assets/img/opt/manifest.json'), { force: true });
// ảnh admin tải lên qua CMS + trang quản trị
if (fs.existsSync(nodePath.join(ROOT, 'assets/img/uploads'))) copy('assets/img/uploads', 'assets/img/uploads');
// Trang quản trị Sveltia cũ: bỏ khi nội dung đã do COBI WORK Platform quản lý (sửa file trực tiếp sẽ bị ghi đè)
if (!fs.existsSync(nodePath.join(ROOT, 'content/.cms-managed'))) copy('admin', 'admin');

const assetVersion = crypto.createHash('md5')
  .update(fs.readFileSync(nodePath.join(ROOT, 'assets/css/style.css')))
  .update(fs.readFileSync(nodePath.join(ROOT, 'assets/js/main.js')))
  .digest('hex').slice(0, 8);

// ---- render các trang
const write = (rel, html) => {
  const f = nodePath.join(DIST, rel);
  fs.mkdirSync(nodePath.dirname(f), { recursive: true });
  fs.writeFileSync(f, html);
};

let count = 0;
// LANGS=vi node src/build.mjs  → chỉ build một số ngôn ngữ (xem nhanh khi đang sửa)
const renderLangs = process.env.LANGS ? process.env.LANGS.split(',') : config.languages;
for (const lang of renderLangs) {
  for (const key of Object.keys(routes)) {
    const ctx = { t: dicts[lang], lang, key, dicts, assetVersion, posts };
    write(outFile(key, lang), pages[key](ctx));
    count++;
  }
  // trang chi tiết bài viết; nút đổi ngôn ngữ dẫn tới bản dịch cùng slug (nếu có) hoặc trang Tin tức
  for (const post of posts[lang]) {
    const altLangs = config.languages.filter((l) => posts[l].some((p) => p.slug === post.slug));
    const langPaths = Object.fromEntries(config.languages.map((l) => [l, altLangs.includes(l) ? `${path('blog', l)}${post.slug}/` : path('blog', l)]));
    const related = posts[lang].filter((p) => p.slug !== post.slug).slice(0, 3);
    const ctx = { t: dicts[lang], lang, key: 'blog', dicts, assetVersion, posts, langPaths, altLangs };
    write(`${post.url.replace(/^\//, '')}index.html`, blogPost(ctx, post, related));
    count++;
  }
}
// ---- landing page chiến dịch (content/landing/<lang>/<slug>.json, do Platform xuất)
for (const lang of renderLangs) {
  for (const lp of landing[lang]) {
    const altLangs = config.languages.filter((l) => landing[l].some((x) => x.slug === lp.slug));
    const langPaths = Object.fromEntries(config.languages.map((l) => [l, altLangs.includes(l) ? landingPath(l, lp.slug) : path('home', l)]));
    const ctx = { t: dicts[lang], lang, key: 'lp', dicts, assetVersion, posts, langPaths, altLangs };
    write(`${landingPath(lang, lp.slug).replace(/^\//, '')}index.html`, landingPage(ctx, lp));
    count++;
  }
}
write('404.html', notFound({ t: dicts[config.defaultLang], lang: config.defaultLang, key: 'home', dicts, assetVersion, is404: true }));

// ---- sitemap.xml (có hreflang alternates)
const today = new Date().toISOString().slice(0, 10);
const urls = [];
for (const key of Object.keys(routes)) {
  if (noindexPages.has(key)) continue;
  for (const lang of config.languages) {
    if (dicts[lang].seoOverrides?.[key]?.noindex) continue;
    if (key === 'blog' && !posts[lang].length) continue; // trang Tin tức trống -> noindex, không đưa vào sitemap
    if (key === 'longhau' && !dicts[lang].pages.longhau.published) continue; // chi nhánh chưa công khai
    const alts = config.languages
      .map((l) => `    <xhtml:link rel="alternate" hreflang="${dicts[l].lang.html}" href="${absUrl(key, l)}"/>`)
      .join('\n');
    const prio = key === 'home' ? '1.0' : ['office', 'coworking', 'meeting', 'daypass', 'spaces'].includes(key) ? '0.9' : ['privacy', 'terms'].includes(key) ? '0.2' : '0.7';
    urls.push(`  <url>\n    <loc>${absUrl(key, lang)}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${prio}</priority>\n${alts}\n    <xhtml:link rel="alternate" hreflang="x-default" href="${absUrl(key, config.defaultLang)}"/>\n  </url>`);
  }
}
for (const lang of config.languages) {
  for (const post of posts[lang]) {
    if (post.noindex) continue;
    const alts = config.languages.filter((l) => posts[l].some((p) => p.slug === post.slug))
      .map((l) => `    <xhtml:link rel="alternate" hreflang="${dicts[l].lang.html}" href="${config.siteUrl}${path('blog', l)}${post.slug}/"/>`).join('\n');
    urls.push(`  <url>\n    <loc>${config.siteUrl}${post.url}</loc>\n    <lastmod>${post.date}</lastmod>\n    <priority>0.6</priority>\n${alts}\n  </url>`);
  }
}
for (const lang of config.languages) {
  for (const lp of landing[lang]) {
    if (lp.seo?.noindex) continue;
    urls.push(`  <url>\n    <loc>${config.siteUrl}${landingPath(lang, lp.slug)}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>0.5</priority>\n  </url>`);
  }
}
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`);

// ---- robots.txt
// Trang cảm ơn dùng thẻ noindex (không chặn bằng robots để Google đọc được thẻ đó)
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${config.siteUrl}/sitemap.xml\n`);

// ---- cấu hình server: Apache/cPanel (.htaccess) + Netlify/Cloudflare Pages (_headers)
write('.htaccess', `# Cobi Work – Apache / cPanel
ErrorDocument 404 /404.html
DirectoryIndex index.html
Options -Indexes

<IfModule mod_rewrite.c>
  RewriteEngine On
  # Bắt buộc HTTPS + bỏ www
  RewriteCond %{HTTPS} off [OR]
  RewriteCond %{HTTP_HOST} ^www\\. [NC]
  RewriteRule ^ https://${new URL(config.siteUrl).host}%{REQUEST_URI} [L,R=301]
  # Thêm dấu / cuối URL thư mục
  RewriteCond %{REQUEST_FILENAME} -d
  RewriteCond %{REQUEST_URI} !/$
  RewriteRule ^(.*)$ /$1/ [L,R=301]
</IfModule>

<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css application/javascript application/json image/svg+xml application/xml text/plain
</IfModule>

<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresByType text/html "access plus 0 seconds"
  ExpiresByType text/css "access plus 1 year"
  ExpiresByType application/javascript "access plus 1 year"
  ExpiresByType image/webp "access plus 1 year"
  ExpiresByType image/jpeg "access plus 1 year"
  ExpiresByType image/png "access plus 1 year"
</IfModule>

<IfModule mod_headers.c>
  Header always set X-Content-Type-Options "nosniff"
  Header always set Referrer-Policy "strict-origin-when-cross-origin"
  Header always set X-Frame-Options "SAMEORIGIN"
</IfModule>
`);
write('_headers', `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: SAMEORIGIN
/assets/css/*
  Cache-Control: public, max-age=31536000, immutable
/assets/js/*
  Cache-Control: public, max-age=31536000, immutable
/assets/img/*
  Cache-Control: public, max-age=604800
`);

console.log(`✓ Built ${count} pages (${config.languages.length} languages) + 404, sitemap.xml, robots.txt → dist/`);
if (problems) console.warn(`⚠ ${problems} ngôn ngữ có key lệch — xem cảnh báo ở trên.`);
