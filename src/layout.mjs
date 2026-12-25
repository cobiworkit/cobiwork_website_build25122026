// Khung trang: <head> SEO + tracking, header, footer, thanh liên hệ cố định
import config from '../site.config.mjs';
import { path, absUrl, noindexPages } from './routes.mjs';
import { esc, icon, logo, imgSrc, modals, flag, PRODUCTS, BRANCHES, addrLine } from './components.mjs';
// chi nhánh chưa xuất bản (Long Hậu nháp) không xuất hiện trong menu / chân trang
const liveBranches = (t) => BRANCHES.filter((b) => b.key !== 'longhau' || t.pages.longhau.published);

const FONTS = {
  base: 'family=Be+Vietnam+Pro:wght@300;400;500;600&family=Noto+Serif+Display:ital,wght@0,400;0,600;1,400',
  ko: '&family=Noto+Sans+KR:wght@300;400;500;700&family=Noto+Serif+KR:wght@400;500',
  zh: '&family=Noto+Sans+SC:wght@300;400;500;700&family=Noto+Serif+SC:wght@400;500',
};

// ------------------------------------------------------------ structured data
export function businessSchema() {
  const a = config.address;
  const c = config.contact;
  return {
    '@type': ['LocalBusiness', 'ProfessionalService'],
    '@id': `${config.siteUrl}/#business`,
    name: config.brand,
    alternateName: 'Cobi Work Coworking Space',
    url: config.siteUrl + '/',
    logo: `${config.siteUrl}/assets/img/opt/icon-512.png`,
    image: [`${config.siteUrl}/assets/img/opt/og-image.jpg`, config.siteUrl + imgSrc('difference', 1600)],
    telephone: c.phone,
    email: c.email,
    priceRange: '$$',
    address: {
      '@type': 'PostalAddress',
      streetAddress: a.street,
      addressLocality: a.ward,
      addressRegion: a.city,
      postalCode: a.postalCode,
      addressCountry: a.country,
    },
    geo: { '@type': 'GeoCoordinates', latitude: a.lat, longitude: a.lng },
    hasMap: a.mapsLink,
    areaServed: ['Phú Mỹ Hưng', 'Quận 7', 'Thành phố Hồ Chí Minh'],
    sameAs: Object.values(config.social).filter(Boolean),
  };
}

function websiteSchema(lang, t) {
  return {
    '@type': 'WebSite',
    '@id': `${config.siteUrl}/#website-${lang}`,
    url: absUrl('home', lang),
    name: config.brand,
    inLanguage: t.lang.html,
    publisher: { '@id': `${config.siteUrl}/#business` },
  };
}

// ------------------------------------------------------------ tracking
function trackingHead() {
  const tr = config.tracking;
  const consentDefault = config.consentMode === 'notice' ? 'granted' : 'denied';
  let out = `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}
(function(){var c=null;try{c=localStorage.getItem('cobi_consent')}catch(e){}var g=c==='granted'||(c===null&&'${consentDefault}'==='granted')?'granted':'denied';
gtag('consent','default',{ad_storage:g,analytics_storage:g,ad_user_data:g,ad_personalization:g,wait_for_update:500});})();</script>\n`;
  if (tr.gtmId) {
    out += `<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${tr.gtmId}');</script>\n`;
  } else if (tr.ga4Id) {
    out += `<script async src="https://www.googletagmanager.com/gtag/js?id=${tr.ga4Id}"></script><script>gtag('js',new Date());gtag('config','${tr.ga4Id}');</script>\n`;
  }
  if (tr.metaPixelId) {
    out += `<script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
(function(){var c=null;try{c=localStorage.getItem('cobi_consent')}catch(e){}if(!(c==='granted'||(c===null&&'${consentDefault}'==='granted')))fbq('consent','revoke');})();
fbq('init','${tr.metaPixelId}');fbq('track','PageView');</script>\n`;
  }
  return out;
}

function trackingBody() {
  const id = config.tracking.gtmId;
  return id ? `<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${id}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>` : '';
}

const hasTracking = () => Object.entries(config.tracking).some(([k, v]) => k !== 'googleSiteVerification' && v);

// ------------------------------------------------------------ header
function langSwitcher(ctx, mobile = false) {
  const { key, lang, dicts } = ctx;
  const items = config.languages
    .map((l) => `<li><a href="${ctx.langPaths?.[l] || path(key, l)}" hreflang="${dicts[l].lang.html}" lang="${dicts[l].lang.html}"${l === lang ? ' aria-current="true"' : ''}>${flag(l)}${esc(dicts[l].lang.name)}</a></li>`)
    .join('');
  if (mobile) return `<ul class="lang-list">${items}</ul>`;
  return `<div class="lang-switch dd">
    <button class="dd-toggle" aria-expanded="false" aria-controls="dd-lang" aria-label="${esc(ctx.t.nav.language)}: ${esc(ctx.t.lang.name)}">${flag(lang)}<span>${esc(ctx.t.lang.code.toUpperCase())}</span><svg class="icon chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
    <ul class="dd-menu dd-menu--right" id="dd-lang">${items}</ul>
  </div>`;
}

const SOL_ICON = { office: 'office', coworking: 'coworking', meeting: 'calendar', daypass: 'daypass' };

function header(ctx) {
  const { t, lang } = ctx;
  const n = t.nav;
  const solLinks = PRODUCTS.map((k) => `<li><a href="${path(k, lang)}">${icon(SOL_ICON[k])}<span>${esc(n[k])}</span></a></li>`).join('');
  const cur = (k) => (ctx.key === k ? ' aria-current="page"' : '');
  return `<a class="skip-link" href="#main">${esc(n.skip)}</a>
<header class="site-header" data-header>
  <div class="topbar">
    <div class="container topbar__inner">
      <ul class="topbar__links">
        <li><a href="${path('community', lang)}"${cur('community')}>${esc(n.community)}</a></li>
        <li><a href="${path('blog', lang)}"${cur('blog')}>${esc(n.blog)}</a></li>
        <li><a href="${path('faq', lang)}"${cur('faq')}>${esc(n.faq)}</a></li>
      </ul>
      <ul class="topbar__links">
        <li><a href="${path('contact', lang)}"${cur('contact')}>${esc(n.contact)}</a></li>
        <li><a href="tel:${config.contact.phone}">${icon('phone')}${esc(config.contact.phoneDisplay)}</a></li>
      </ul>
    </div>
  </div>
  <div class="container header-inner">
    <a class="logo" href="${path('home', lang)}" aria-label="Cobi Work – ${esc(t.common.home)}">${logo('dark')}${logo('light', 'logo-img logo-img--light')}</a>
    <nav class="main-nav" aria-label="${esc(t.common.a11y.mainNav)}">
      <ul>
        <li class="dd"><button class="dd-toggle" aria-expanded="false" aria-controls="dd-loc">${esc(n.location)}${icon('chevron', 'icon chev')}</button>
          <div class="dd-menu dd-sol" id="dd-loc"><ul>${liveBranches(t).map((b) => `<li><a href="${path(b.key, lang)}">${icon('pin')}<span>${esc(t.pages[b.key].name)}</span></a></li>`).join('')}</ul></div></li>
        ${PRODUCTS.map((k) => `<li><a href="${path(k, lang)}"${cur(k)}>${esc(n[k])}</a></li>`).join('')}
        <li><a href="${path('spaces', lang)}#pricing"${cur('spaces')}>${esc(n.pricing)}</a></li>
      </ul>
    </nav>
    <div class="header-actions">
      <button type="button" class="btn btn-primary btn-sm btn-caps header-cta" data-quote="">${esc(n.consult)}</button>
      ${langSwitcher(ctx)}
      <button class="nav-toggle" aria-expanded="false" aria-controls="mobile-nav" aria-label="${esc(n.menu)}">${icon('menu')}</button>
    </div>
  </div>
  <div class="mobile-nav" id="mobile-nav" hidden>
    <div class="container">
      <ul class="mobile-nav__list">
        ${liveBranches(t).map((b) => `<li><a href="${path(b.key, lang)}">${esc(t.pages[b.key].name)}</a></li>`).join('')}
        ${PRODUCTS.map((k) => `<li><a href="${path(k, lang)}">${esc(n[k])}</a></li>`).join('')}
        <li><a href="${path('spaces', lang)}#pricing">${esc(n.pricing)}</a></li>
        <li><a href="${path('community', lang)}">${esc(n.community)}</a></li>
        <li><a href="${path('blog', lang)}">${esc(n.blog)}</a></li>
        <li><a href="${path('faq', lang)}">${esc(n.faq)}</a></li>
        <li><a href="${path('contact', lang)}">${esc(n.contact)}</a></li>
      </ul>
      <div class="btn-row"><a class="btn btn-primary btn-caps" href="${path('tour', lang)}">${esc(n.tour)}</a><a class="btn btn-outline" href="tel:${config.contact.phone}">${esc(config.contact.phoneDisplay)}</a></div>
      <p class="mobile-nav__label">${esc(n.language)}</p>
      ${langSwitcher(ctx, true)}
    </div>
  </div>
</header>`;
}

// ------------------------------------------------------------ footer
/** Thông tin pháp nhân ở chân trang: logo công ty cạnh tên giao dịch COBI WORK */
function companyInfo({ t, lang }) {
  const co = config.company;
  const l = t.footer.company;
  const rows = [
    [l.tradingName, co.tradingName],
    [l.registrationNumber, co.registrationNumber],
    [l.address, lang === 'vi' ? co.addressVi : co.addressEn],
    [l.registered, l.registeredValue],
  ];
  return `<section class="company" id="company" aria-labelledby="company-title"><div class="container company__grid">
    <div class="company__brand">
      <h2 class="footer-title" id="company-title">${esc(l.title)}</h2>
      <div class="company__logos">
        <img src="/assets/img/opt/cobi-one.svg" alt="COBI ONE" width="600" height="97" loading="lazy">
        <span aria-hidden="true"></span>
        ${logo('dark', 'company__logo-work')}
      </div>
    </div>
    <div>
      <p class="company__name">${esc(co.nameVi)}</p>
      <p class="company__name-en">${esc(co.nameEn)}</p>
      <p class="company__brand-of">${esc(l.brandOf)}</p>
      <dl class="company__list">${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
    </div>
  </div></section>`;
}

function footer(ctx) {
  const { t, lang } = ctx;
  const c = config.contact;
  const s = config.social;
  const col = (title, items) => `<div class="footer-col"><h2 class="footer-title">${esc(title)}</h2><ul>${items.map(([href, l]) => `<li><a href="${href}">${esc(l)}</a></li>`).join('')}</ul></div>`;
  return `<footer class="site-footer">
  <div class="container footer-grid">
    <div class="footer-col">
      <h2 class="footer-title">${esc(t.footer.follow)}</h2>
      <div class="social">
        ${s.linkedin ? `<a href="${s.linkedin}" target="_blank" rel="noopener" aria-label="LinkedIn">${icon('linkedin')}</a>` : ''}
        ${s.facebook ? `<a href="${s.facebook}" target="_blank" rel="noopener" aria-label="Facebook">${icon('facebook')}</a>` : ''}
        ${s.instagram ? `<a href="${s.instagram}" target="_blank" rel="noopener" aria-label="Instagram">${icon('instagram')}</a>` : ''}
      </div>
    </div>
    ${col(t.footer.solutions, [...PRODUCTS.map((k) => [path(k, lang), t.nav[k]]), [path('spaces', lang), t.nav.allSolutions]])}
    ${col(t.footer.locations, liveBranches(t).map((b) => [path(b.key, lang), t.pages[b.key].name]))}
    ${col(t.footer.about, [[path('community', lang), t.nav.community], [path('blog', lang), t.nav.blog], [path('tour', lang), t.nav.tour], [path('faq', lang), t.nav.faq], [path('contact', lang), t.nav.contact]])}
    <div class="footer-col"><h2 class="footer-title">${esc(t.footer.contact)}</h2>
      <ul class="footer-contact">
        <li>${esc(addrLine(lang))}</li>
        <li><a href="tel:${c.phone}">${esc(c.phoneDisplay)}</a> (Zalo / WhatsApp)</li>
        <li><a href="mailto:${c.email}">${esc(c.email)}</a></li>
      </ul>
    </div>
  </div>
  ${companyInfo(ctx)}
  <div class="footer-bottom"><div class="container footer-bottom__inner">
    <p>${esc(t.footer.rights)}</p>
    <ul>
      <li><a href="${path('terms', lang)}">${esc(t.footer.terms)}</a></li>
      <li><a href="${path('privacy', lang)}">${esc(t.footer.privacy)}</a></li>
    </ul>
  </div></div>
</footer>`;
}

function floatingContact(ctx) {
  const { t, lang } = ctx;
  const c = config.contact;
  return `<a class="side-tab" href="${path('tour', lang)}">${icon('calendar')}<span>${esc(t.nav.tour)}</span></a>
<a class="chat-bubble" href="${c.zalo}" target="_blank" rel="noopener" aria-label="${esc(t.common.zalo)}">${icon('chat')}</a>
<nav class="mobile-cta" aria-label="${esc(t.common.a11y.quick)}">
  <a href="tel:${c.phone}">${icon('phone')}<span>${esc(t.common.call)}</span></a>
  <a href="${c.zalo}" target="_blank" rel="noopener">${icon('chat')}<span>Zalo</span></a>
  <a href="${path('tour', lang)}" class="primary">${icon('calendar')}<span>${esc(t.nav.tour)}</span></a>
</nav>`;
}

function cookieBanner(ctx) {
  if (!hasTracking()) return '';
  const c = ctx.t.cookie;
  const declineBtn = config.consentMode === 'notice' ? '' : `<button class="btn btn-ghost btn-sm" data-consent="denied">${esc(c.decline)}</button>`;
  return `<div class="cookie" data-cookie hidden role="dialog" aria-label="Cookie">
  <p>${esc(c.text)} <a href="${path('privacy', ctx.lang)}">${esc(c.more)}</a></p>
  <div>${declineBtn}<button class="btn btn-primary btn-sm" data-consent="granted">${esc(c.accept)}</button></div>
</div>`;
}

// ------------------------------------------------------------ page
export function layout(ctx, { title, desc, body, schema = [], ogImage, preload = '', ogType = 'website', overlay = false, noindex: forceNoindex = false, scripts = [] }) {
  const { t, lang, key, dicts, assetVersion } = ctx;
  // SEO từng trang do Platform quản lý (content/data/<lang>.json → seo.<khóa trang>)
  const ov = !ctx.langPaths && t.seoOverrides && t.seoOverrides[key];
  if (ov) {
    if (ov.title) title = ov.title;
    if (ov.desc) desc = ov.desc;
    if (ov.noindex) forceNoindex = true;
  }
  // Bài viết blog có URL riêng (ctx.langPaths) và chỉ có hreflang cho ngôn ngữ đã dịch (ctx.altLangs)
  const canonical = ctx.langPaths ? config.siteUrl + ctx.langPaths[lang] : absUrl(key, lang);
  const noindex = noindexPages.has(key) || ctx.is404 || forceNoindex;
  const altLangs = ctx.altLangs || config.languages;
  const altUrl = (l) => (ctx.langPaths ? config.siteUrl + ctx.langPaths[l] : absUrl(key, l));
  const alternates = altLangs
    .map((l) => `<link rel="alternate" hreflang="${dicts[l].lang.html}" href="${altUrl(l)}">`)
    .join('\n') + (altLangs.includes(config.defaultLang) ? `\n<link rel="alternate" hreflang="x-default" href="${altUrl(config.defaultLang)}">` : '');
  const ogAlt = config.languages.filter((l) => l !== lang).map((l) => `<meta property="og:locale:alternate" content="${dicts[l].lang.locale}">`).join('\n');
  const image = ogImage || `${config.siteUrl}/assets/img/opt/og-image.jpg`;
  const graph = { '@context': 'https://schema.org', '@graph': [businessSchema(), websiteSchema(lang, t), ...schema] };
  const fonts = FONTS.base + (FONTS[lang] || '');
  const clientCfg = {
    lang,
    endpoint: config.formEndpoint,
    email: config.contact.email,
    thanks: path('thanks', lang),
    consentMode: config.consentMode,
    tiktok: config.tracking.tiktokPixelId,
    msg: { required: t.form.required, phone: t.form.invalidPhone, email: t.form.invalidEmail },
    paths: Object.fromEntries(['location', 'longhau', ...PRODUCTS].map((k) => [k, path(k, lang)])),
  };

  return `<!doctype html>
<html lang="${t.lang.html}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<script>(function(d){d.classList.add('js');if('IntersectionObserver'in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('motion');setTimeout(function(){if(!window.__cobiMotion)d.classList.remove('motion')},4000)}try{if(sessionStorage.getItem('cobi_portal_seen'))d.classList.add('portal-seen')}catch(e){}})(document.documentElement)</script>
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="${noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'}">
${ctx.is404 ? '' : `<link rel="canonical" href="${canonical}">`}
${noindex ? '' : alternates}
${config.tracking.googleSiteVerification ? `<meta name="google-site-verification" content="${config.tracking.googleSiteVerification}">` : ''}
<meta property="og:type" content="${ogType}">
<meta property="og:site_name" content="Cobi Work">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="${t.lang.locale}">
${ogAlt}
<meta name="twitter:card" content="summary_large_image">
<meta name="geo.region" content="VN-SG">
<meta name="geo.placename" content="Ho Chi Minh City">
<meta name="geo.position" content="${config.address.lat};${config.address.lng}">
<meta name="ICBM" content="${config.address.lat}, ${config.address.lng}">
<meta name="theme-color" content="#ffffff">
<meta name="view-transition" content="same-origin">
<link rel="icon" type="image/png" sizes="32x32" href="/assets/img/opt/favicon-32.png">
<link rel="apple-touch-icon" href="/assets/img/opt/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preload" as="style" href="https://fonts.googleapis.com/css2?${fonts}&display=swap" onload="this.onload=null;this.rel='stylesheet'">
<noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?${fonts}&display=swap"></noscript>
<link rel="stylesheet" href="/assets/css/style.css?v=${assetVersion}">
${preload}
<script type="application/ld+json">${JSON.stringify(graph).replace(/</g, '\\u003c')}</script>
${trackingHead()}
</head>
<body class="lang-${lang} page-${key}${overlay ? ' has-overlay' : ''}">
${trackingBody()}
${header(ctx)}
<main id="main">
${body}
</main>
${footer(ctx)}
${floatingContact(ctx)}
${modals(ctx)}
${cookieBanner(ctx)}
<script>window.COBI=${JSON.stringify(clientCfg)};</script>
${scripts.map((src) => `<script src="${src}?v=${assetVersion}" defer></script>`).join('\n')}
<script src="/assets/js/main.js?v=${assetVersion}" defer></script>
</body>
</html>`;
}
