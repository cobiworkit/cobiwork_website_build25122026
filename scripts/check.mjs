// Kiểm tra SEO & link hỏng trên dist/:  node scripts/check.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const files = [];
(function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (f === 'admin') continue; fs.statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') && files.push(p); } })(DIST);

const exists = (url) => {
  const clean = decodeURIComponent(url.split(/[?#]/)[0]);
  const p = path.join(DIST, clean);
  return fs.existsSync(p) && (fs.statSync(p).isFile() || fs.existsSync(path.join(p, 'index.html')));
};

const titles = new Map();
let issues = 0;
const warn = (f, m) => { issues++; console.log(`✗ ${path.relative(DIST, f)}: ${m}`); };

for (const f of files) {
  const html = fs.readFileSync(f, 'utf8');
  const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || '';
  const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
  const noindex = /noindex/.test(html);
  const h1 = (html.match(/<h1[\s>]/g) || []).length;
  if (!title) warn(f, 'missing title');
  if (!noindex && [...title].length > 70) warn(f, `title ${[...title].length} chars: ${title}`);
  const cjk = /<html lang="(ko|zh)/.test(html);
  const [dMin, dMax] = cjk ? [35, 120] : [70, 170];
  if (!noindex && ([...desc].length < dMin || [...desc].length > dMax)) warn(f, `description ${[...desc].length} chars`);
  if (h1 !== 1) warn(f, `${h1} <h1>`);
  if (titles.has(title)) warn(f, `duplicate title with ${titles.get(title)}`);
  titles.set(title, path.relative(DIST, f));
  if (!noindex && (html.match(/hreflang=/g) || []).length < 5) warn(f, 'missing hreflang');
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(m[1]); } catch { warn(f, 'invalid JSON-LD'); }
  }
  for (const m of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) if (!exists(m[1])) warn(f, `broken link ${m[1]}`);
  for (const m of html.matchAll(/srcset="([^"]*)"/g)) for (const s of m[1].split(',')) { const u = s.trim().split(' ')[0]; if (u.startsWith('/') && !exists(u)) warn(f, `broken image ${u}`); }
  for (const m of html.matchAll(/<img (?![^>]*alt=)/g)) warn(f, 'img without alt');
}
console.log(`${files.length} pages checked, ${issues} issue(s).`);

// ---- việc cần xong trước khi đưa lên production (chỉ cảnh báo, không làm build thất bại)
{
  const ROOT = path.resolve(DIST, '..');
  const settingsFile = path.join(ROOT, 'content/settings.json');
  const st = (await import('../site.config.mjs')).default; // đã gộp biến môi trường của nơi host
  const todo = [];
  const ep = st.formEndpoint || '';
  if (!ep) todo.push('Form chưa có nơi nhận lead (formEndpoint trống) — khách gửi form sẽ chỉ mở email.');
  else if (/localhost|127\.0\.0\.1/.test(ep)) todo.push(`Form đang gửi về máy local (${ep}) — đổi sang địa chỉ Platform thật trước khi chạy quảng cáo.`);
  const tr = st.tracking || {};
  if (!tr.gtmId && !tr.ga4Id) todo.push('Chưa gắn GTM / GA4 — quảng cáo sẽ không đo được chuyển đổi.');
  const drafts = new Set();
  for (const f of files) {
    const html = fs.readFileSync(f, 'utf8');
    if (/noindex/.test(html)) continue;
    if (/Đang cập nhật|NHÁP/.test(html)) drafts.add(path.relative(DIST, f));
  }
  if (drafts.size) todo.push(`Còn chữ "Đang cập nhật"/"NHÁP" trên ${drafts.size} trang công khai, ví dụ ${[...drafts].slice(0, 3).join(', ')}.`);
  // Trên Netlify (site thật và site thử): form không có nơi nhận thật thì dừng, giữ nguyên bản đang chạy để không mất lead
  if (process.env.NETLIFY && process.env.CONTEXT === 'production' && !/^https:\/\//.test(ep)) {
    console.error('✗ Chưa đặt biến FORM_ENDPOINT (https://...) trên Netlify. Dừng xuất bản.');
    issues++;
  }
  if (todo.length) { console.log('\n⚠ Trước khi lên production:'); todo.forEach((x) => console.log('  - ' + x)); }
}
process.exit(issues ? 1 : 0);
