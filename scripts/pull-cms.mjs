// Kéo nội dung ĐÃ XUẤT BẢN từ COBI WORK Platform về thư mục content/ rồi để src/build.mjs build như bình thường.
//   CMS_URL=http://localhost:3010 node scripts/pull-cms.mjs
// Ghi: content/settings.json (gộp), content/data/<lang>.json, content/blog/<lang>/*.md, content/landing/<lang>/*.json
// và file đánh dấu content/.cms-managed (từ đó nội dung do Platform quản lý, không sửa tay các file trên).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONTENT = path.join(ROOT, 'content');
const CMS_URL = (process.env.CMS_URL || 'http://localhost:3010').replace(/\/$/, '');
const LANGS = ['vi', 'en', 'ko', 'zh'];
const SAFE_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const res = await fetch(`${CMS_URL}/api/site-export`, { signal: AbortSignal.timeout(60_000) });
if (!res.ok) {
  console.error(`✗ Không lấy được nội dung từ ${CMS_URL}/api/site-export (HTTP ${res.status})`);
  process.exit(1);
}
const exp = await res.json();

// Chặn trường hợp CMS chưa nhập nội dung: không xóa nội dung hiện có của website
const hasContent = LANGS.some((l) => Object.keys(exp.data?.[l] ?? {}).length || exp.posts?.[l]?.length);
if (!hasContent && !process.argv.includes('--force')) {
  console.error('✗ CMS chưa có nội dung đã xuất bản. Dừng để không xóa nội dung website. (Chạy lại với --force nếu thật sự muốn.)');
  process.exit(1);
}

// ---- ảnh tải lên ở CMS (ảnh bìa, ảnh trong bài, logo khách...) -> tải về assets/img/uploads/cms/ và đổi đường dẫn,
//      để website tĩnh không phụ thuộc máy chủ CMS (CMS có thể chỉ chạy nội bộ). Ảnh tải lỗi thì giữ link gốc và cảnh báo.
const MEDIA_DIR = path.join(ROOT, 'assets', 'img', 'uploads', 'cms');
const MEDIA_EXT = /\.(jpe?g|png|webp|avif|gif)$/i;
const cmsOrigin = new URL(CMS_URL).origin;
const mediaRe = /https?:\/\/[^\s"'<>()]+/g;
const found = new Set();
(function collect(v) {
  if (typeof v === 'string') { for (const u of v.match(mediaRe) || []) if (isCmsMedia(u)) found.add(u); }
  else if (Array.isArray(v)) v.forEach(collect);
  else if (v && typeof v === 'object') Object.values(v).forEach(collect);
})(exp);
function isCmsMedia(u) {
  try { const x = new URL(u); return x.origin === cmsOrigin && x.pathname.startsWith('/api/media/') && MEDIA_EXT.test(x.pathname); } catch { return false; }
}
fs.mkdirSync(MEDIA_DIR, { recursive: true });
const localOf = new Map();
let mediaFail = 0;
for (const u of found) {
  const ext = (new URL(u).pathname.match(MEDIA_EXT)?.[0] || '.jpg').toLowerCase();
  const name = crypto.createHash('sha1').update(u).digest('hex').slice(0, 16) + ext;
  const file = path.join(MEDIA_DIR, name);
  try {
    if (!fs.existsSync(file)) {
      const r = await fetch(u, { signal: AbortSignal.timeout(30_000) });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const type = r.headers.get('content-type') || '';
      if (!type.startsWith('image/') || type.includes('svg')) throw new Error(`không phải ảnh (${type})`);
      fs.writeFileSync(file, Buffer.from(await r.arrayBuffer()));
    }
    localOf.set(u, `/assets/img/uploads/cms/${name}`);
  } catch (err) {
    mediaFail++;
    console.warn(`⚠ Không tải được ảnh ${u}: ${err.message} (giữ link gốc)`);
  }
}
// xóa ảnh CMS cũ không còn dùng
const keep = new Set([...localOf.values()].map((p) => path.basename(p)));
for (const f of fs.readdirSync(MEDIA_DIR)) if (!keep.has(f)) fs.rmSync(path.join(MEDIA_DIR, f));
const relink = (v) => {
  if (typeof v === 'string') return v.replace(mediaRe, (u) => localOf.get(u) || u);
  if (Array.isArray(v)) return v.map(relink);
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, relink(x)]));
  return v;
};
for (const k of ['data', 'posts', 'landing']) exp[k] = relink(exp[k]);

const writeJson = (f, data) => {
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, JSON.stringify(data, null, 2) + '\n');
};
const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
const merge = (a, b) => {
  const out = { ...a };
  for (const [k, v] of Object.entries(b ?? {})) out[k] = isObj(v) && isObj(a?.[k]) ? merge(a[k], v) : v;
  return out;
};
const resetDir = (dir, ext) => {
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(dir)) if (f.endsWith(ext)) fs.rmSync(path.join(dir, f));
};

// settings.json: gộp để giữ các khóa website tự quản lý (nếu có)
const settingsFile = path.join(CONTENT, 'settings.json');
const current = fs.existsSync(settingsFile) ? JSON.parse(fs.readFileSync(settingsFile, 'utf8')) : {};
writeJson(settingsFile, merge(current, exp.settings));

let nPosts = 0;
let nLanding = 0;
for (const lang of LANGS) {
  writeJson(path.join(CONTENT, 'data', `${lang}.json`), exp.data?.[lang] ?? {});

  const blogDir = path.join(CONTENT, 'blog', lang);
  resetDir(blogDir, '.md');
  for (const p of exp.posts?.[lang] ?? []) {
    if (!SAFE_SLUG.test(p.slug)) continue; // chống ghi file ra ngoài thư mục
    fs.writeFileSync(path.join(blogDir, `${p.slug}.md`), p.markdown);
    nPosts++;
  }

  const lpDir = path.join(CONTENT, 'landing', lang);
  resetDir(lpDir, '.json');
  for (const lp of exp.landing?.[lang] ?? []) {
    if (!SAFE_SLUG.test(lp.slug)) continue;
    writeJson(path.join(lpDir, `${lp.slug}.json`), lp);
    nLanding++;
  }
}
fs.writeFileSync(path.join(CONTENT, '.cms-managed'), `Nội dung do COBI WORK Platform quản lý (${CMS_URL}). Lần kéo gần nhất: ${exp.generatedAt}\n`);
console.log(`✓ Đã kéo nội dung từ ${CMS_URL}: ${nPosts} bài viết, ${nLanding} landing page (4 ngôn ngữ), ${localOf.size} ảnh${mediaFail ? `, ${mediaFail} ảnh lỗi` : ''}.`);
