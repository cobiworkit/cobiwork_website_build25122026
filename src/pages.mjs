// Nội dung từng trang — bố cục tham khảo JustCo (trang tổng, trang địa điểm, trang giải pháp)
import config from '../site.config.mjs';
import { path, absUrl } from './routes.mjs';
import { layout } from './layout.mjs';
import {
  esc, icon, img, imgSrc, preloadImg, logo, btn, quoteBtn, secTitle, price, checklist, breadcrumb, contactCards,
  heroPhoto, heroSplit, pageBand, iconColumns, locationCard, solutionsList, checkGrid, trusted, faqList, faqSection,
  includesGrid, typeCards, offeringRows, startBlock, compareTable, gallery, amenitiesList, testimonials, eventsGrid,
  placesGrid, mapEmbed, leadForm, formBlock, branchAddress, portalHero, workTabs, meetCards, statRow, spaceCarousel, members, finder, ladder, proofBand, nextStep, directory, addrLine,
  postCard, fmtDate, tourButton, dayStory, h1Words, PRODUCTS, PRODUCT_IMG, BRANCHES,
} from './components.mjs';

// ------------------------------------------------------------ schema helpers
const crumbSchema = (ctx, items) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [{ name: ctx.t.common.home, key: 'home' }, ...items].map((b, i) => ({
    '@type': 'ListItem', position: i + 1, name: b.name, item: absUrl(b.key, ctx.lang),
  })),
});

const faqSchema = (items) => ({
  '@type': 'FAQPage',
  mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});

function serviceSchema(ctx, key) {
  const p = ctx.t.products[key];
  const pr = config.pricing;
  const offer = {
    coworking: pr.hotDeskUsdMonth && { price: pr.hotDeskUsdMonth, priceCurrency: 'USD', unitText: 'MONTH' },
    meeting: pr.meetingRoomUsdFrom && { price: pr.meetingRoomUsdFrom, priceCurrency: 'USD' },
    daypass: pr.dayPassVnd && { price: pr.dayPassVnd, priceCurrency: 'VND', unitText: 'DAY' },
  }[key];
  return {
    '@type': 'Service',
    name: `${p.name} – Cobi Work`,
    serviceType: p.name,
    description: p.short,
    url: absUrl(key, ctx.lang),
    image: config.siteUrl + imgSrc(PRODUCT_IMG[key], 1600),
    provider: { '@id': `${config.siteUrl}/#business` },
    areaServed: { '@type': 'City', name: 'Ho Chi Minh City' },
    ...(offer && {
      offers: {
        '@type': 'Offer', url: absUrl(key, ctx.lang), availability: 'https://schema.org/InStock',
        priceSpecification: { '@type': 'UnitPriceSpecification', minPrice: offer.price, price: offer.price, priceCurrency: offer.priceCurrency, ...(offer.unitText && { unitText: offer.unitText }), valueAddedTaxIncluded: false },
      },
    }),
  };
}

const crumbs = (ctx, ...keys) => keys.map((k) => ({ name: ctx.t.nav[k] || ctx.t.pages[k].h1 || ctx.t.pages[k].name, href: path(k, ctx.lang), key: k }));
const productCrumbs = (ctx, key) => [{ name: ctx.t.nav.solutions, href: path('spaces', ctx.lang), key: 'spaces' }, { name: ctx.t.nav[key], href: path(key, ctx.lang), key }];
const section = (inner, cls = '') => `<section class="section ${cls}"><div class="container">${inner}</div></section>`;

/** Banner ảnh cuối trang — chỉ dùng ở trang chủ và Cộng đồng, luôn truyền tiêu đề / lời / nút riêng */
function ctaBanner(ctx, { title, text, image, ctas }) {
  return heroPhoto(ctx, { image, h1: title, text, tag: 'h2', cls: 'hero-photo--cta', eager: false, ctas });
}
const tourBtn = (ctx, cls = 'btn-primary') => btn(path('tour', ctx.lang), ctx.t.common.bookTour, cls);
const callBtn = (ctx, cls = 'btn-outline') => btn(`tel:${config.contact.phone}`, `${ctx.t.common.call} ${config.contact.phoneDisplay}`, cls);

// ------------------------------------------------------------ HOME
// Mỗi khối một việc: hero (ở đâu, là gì) -> thang thuê -> một ngày -> bằng chứng -> chi nhánh -> hỏi đáp -> hẹn tham quan
function home(ctx) {
  const { t, lang } = ctx;
  const h = t.pages.home;
  const S = h.sections;
  const posts = (ctx.posts?.[lang] || []).slice(0, 3);
  const head = (title, link = '') => `<div class="tec-head"><h2>${esc(title)}</h2>${link}</div>`;
  const more = (href, label) => `<a class="link-arrow" href="${href}">${esc(label)} ${icon('chevronRight')}</a>`;
  // Bố cục theo The Executive Centre: hero ảnh -> tab không gian -> phòng họp & sự kiện -> con số -> ảnh không gian
  // -> ảnh trái/chữ phải -> bài viết mới -> hẹn tham quan. Nội dung và ảnh là của Cobi Work.
  const body = `
${portalHero(ctx)}
<div class="finder-wrap"><div class="container">${finder(ctx)}</div></div>
<section class="tec-sec"><div class="container">${head(S.workTitle)}${workTabs(ctx)}</div></section>
<section class="tec-sec"><div class="container">${head(t.nav.meeting, more(path('meeting', lang), S.meetLink))}${meetCards(ctx)}</div></section>
<section class="tec-sec tec-sec--stats"><div class="container">${statRow(ctx)}</div></section>
<section class="tec-sec"><div class="container">${head(S.spacesTitle, more(path('location', lang), S.spacesLink))}${spaceCarousel(ctx)}</div></section>
${proofBand(ctx, { image: 'event-4', title: h.proof.title, text: h.proof.text, link: more(path('community', lang), h.proof.link) })}
${posts.length ? `<section class="tec-sec"><div class="container">${head(S.postsTitle, more(path('blog', lang), S.postsLink))}<div class="post-grid post-grid--3">${posts.map((p) => postCard(ctx, p)).join('')}</div></div></section>` : ''}
<section class="tec-sec"><div class="container">${head(S.membersTitle || t.common.trustedTitle)}${members(ctx)}</div></section>
${ctaBanner(ctx, { title: h.ctaTitle, text: h.ctaText, image: 'location-5', ctas: [tourBtn(ctx, 'btn-white'), callBtn(ctx, 'btn-white-outline')] })}`;
  return layout(ctx, {
    title: h.title, desc: h.desc, body,
    preload: '<link rel="preload" as="fetch" crossorigin href="/assets/img/opt/difference-1448.webp">',
    scripts: ['/assets/js/vendor/gsap.min.js', '/assets/js/vendor/ScrollTrigger.min.js', '/assets/js/portal.js'],
  });
}

// ------------------------------------------------------------ LOCATION (theo trang centre của JustCo)
function location(ctx) {
  const { t, lang } = ctx;
  const p = t.pages.location;
  const a = config.address;
  const body = `
<section class="centre"><div class="container">
  ${gallery(ctx)}
  <div class="centre__head">${h1Words(p.name)}${tourButton(ctx, p.tour360)}</div>
  <div class="centre__grid">
    <div class="centre__info">
      <p class="centre__intro">${esc(p.intro)}</p>
      <ul class="info-list">
        <li>${icon('pin')}<span>${esc(addrLine(lang))}</span></li>
        <li>${icon('phone')}<a href="tel:${config.contact.phone}">${esc(config.contact.phoneDisplay)}</a></li>
        <li>${icon('mail')}<a href="mailto:${config.contact.email}">${esc(config.contact.email)}</a></li>
        <li>${icon('clock')}<span><strong>${esc(t.common.hours)}:</strong> ${esc(p.hours)}</span></li>
      </ul>
      <div class="btn-row">${btn(path('tour', lang), t.common.bookTour)}${quoteBtn(t.nav.consult, '', '', 'btn-outline', 'cobi-tower')}</div>
    </div>
    <aside class="centre__aside">
      <div class="centre__map">${mapEmbed(ctx, 'map--mini')}<a class="btn btn-outline btn-caps btn-sm" href="${a.mapsLink}" target="_blank" rel="noopener">${esc(t.common.viewMap)}</a></div>
      <ul class="info-list info-list--sm">${p.transport.map((x) => `<li>${icon(x.icon)}<span>${esc(x.t)}</span></li>`).join('')}</ul>
    </aside>
  </div>
</div></section>
${section(`${secTitle(p.amenitiesTitle)}${amenitiesList(ctx)}`, 'section--top0')}
${section(`${secTitle(p.spacesTitle, p.spacesSub)}${solutionsList(ctx)}`, 'section--tint')}
${section(`${secTitle(t.neighborhood.title, t.neighborhood.sub)}${directory(ctx)}`)}
${nextStep(ctx, { title: p.nextTitle, text: p.nextText, ctas: [tourBtn(ctx), btn(a.mapsLink, t.common.viewMap, 'btn-outline', ' target="_blank" rel="noopener"')] })}`;
  return layout(ctx, {
    title: p.title, desc: p.desc, body, preload: preloadImg('hero', '(min-width: 900px) 60vw, 100vw'),
    ogImage: config.siteUrl + imgSrc('difference', 1600),
    schema: [crumbSchema(ctx, crumbs(ctx, 'location'))],
  });
}

// ------------------------------------------------------------ CHI NHÁNH LONG HẬU (nội dung nháp, chờ thông tin chính thức)
function longhau(ctx) {
  const { t, lang } = ctx;
  const p = t.pages.longhau;
  const photos = (p.gallery || []).filter(Boolean);
  const body = `
<section class="centre"><div class="container">
  ${photos.length >= 3 ? gallery(ctx, photos) : `<div class="gal gal--single">${img(photos[0] || 'longhau-placeholder', p.name, { eager: true, sizes: '100vw' })}</div>`}
  <div class="centre__head">${h1Words(p.name)}${tourButton(ctx, p.tour360)}</div>
  <div class="centre__grid">
    <div class="centre__info">
      <p class="centre__intro">${esc(p.intro)}</p>
      ${p.updating ? `<p class="notice">${icon('spark')}<span>${esc(p.updating)}</span></p>` : ''}
      <ul class="info-list">
        <li>${icon('pin')}<span>${esc(p.address)}</span></li>
        <li>${icon('phone')}<a href="tel:${config.contact.phone}">${esc(config.contact.phoneDisplay)}</a></li>
        <li>${icon('mail')}<a href="mailto:${config.contact.email}">${esc(config.contact.email)}</a></li>
        <li>${icon('clock')}<span><strong>${esc(t.common.hours)}:</strong> ${esc(p.hours)}</span></li>
      </ul>
      <div class="btn-row">${btn(path('tour', lang), t.common.bookTour)}${quoteBtn(t.nav.consult, '', '', 'btn-outline', 'long-hau')}</div>
    </div>
    ${p.mapEmbed ? `<aside class="centre__aside">${mapEmbed(ctx, '', p.mapEmbed)}</aside>` : ''}
  </div>
</div></section>
${section(`${secTitle(p.servicesTitle)}${solutionsList(ctx)}`, 'section--tint')}
${nextStep(ctx, { title: p.nextTitle, text: p.nextText, ctas: [callBtn(ctx, 'btn-primary'), btn(config.contact.zalo, t.common.zalo, 'btn-outline', ' target="_blank" rel="noopener"')] })}`;
  // Chỉ cho Google index khi admin bật "Công khai chi nhánh" trong /admin
  return layout(ctx, { title: p.title, desc: p.desc, body, noindex: !p.published, schema: [crumbSchema(ctx, crumbs(ctx, 'longhau'))] });
}

// ------------------------------------------------------------ SOLUTION PAGES
// Mỗi sản phẩm một trình tự khối riêng theo câu hỏi mua hàng của nó (không dùng chung một khuôn)
const START_IMG = { meeting: 'event-2', daypass: 'location-5' };
const PRODUCT_FLOW = {
  office: ['types', 'includes', 'compare', 'voice', 'faq', 'next'],
  coworking: ['types', 'includes', 'compare', 'bridge', 'faq', 'next'],
  meeting: ['types', 'includes', 'proof', 'steps', 'form', 'faq'],
  daypass: ['includes', 'steps', 'form', 'faq', 'bridge'],
};
const VOICE = { office: [1], meeting: [0] };

function productPage(ctx, key) {
  const { t, lang } = ctx;
  const p = t.pages[key];
  const cr = productCrumbs(ctx, key);
  const booking = key === 'meeting' || key === 'daypass';
  const heroCtas = booking
    ? [btn('#form', key === 'meeting' ? t.common.requestBooking : t.common.registerDayPass, 'btn-primary')]
    : [quoteBtn(t.nav.consult, key, '', 'btn-primary'), tourBtn(ctx, 'btn-outline')];
  let tint = false;
  const sec = (inner) => { tint = !tint; return section(inner, tint ? '' : 'section--tint'); };
  const blocks = {
    types: () => sec(`${secTitle(p.typesTitle, p.typesSub)}${typeCards(ctx, key)}`),
    includes: () => sec(`${secTitle(p.includesTitle)}${includesGrid(p.includes)}`),
    compare: () => sec(`${secTitle(p.compareTitle)}${compareTable(ctx, p.compare)}`),
    voice: () => sec(`${secTitle(p.voiceTitle)}${testimonials(ctx, VOICE[key])}`),
    proof: () => `${trusted(ctx, p.proofTitle)}${section(testimonials(ctx, VOICE[key]), 'section--top0')}`,
    steps: () => startBlock(ctx, { image: START_IMG[key], title: p.startTitle, steps: p.steps, cta: btn('#form', key === 'meeting' ? t.common.requestBooking : t.common.registerDayPass, 'btn-primary') }),
    form: () => formBlock(ctx, key),
    faq: () => faqSection(ctx, p.faq, { title: p.faqTitle }),
    bridge: () => nextStep(ctx, { title: p.bridge.title, text: p.bridge.text, tone: 'glass', ctas: [btn(path(p.bridge.to, lang), p.bridge.cta, 'btn-outline')] }),
    next: () => nextStep(ctx, { title: p.nextTitle, text: p.nextText, ctas: [tourBtn(ctx), quoteBtn(t.nav.consult, key, '', 'btn-outline')] }),
  };
  const body = `
${heroSplit(ctx, { image: PRODUCT_IMG[key], h1: p.h1, sub: p.sub, text: p.text, crumbs: cr, badge: [t.common.price, price(ctx, key)], ctas: heroCtas })}
${PRODUCT_FLOW[key].map((b) => blocks[b]()).join('\n')}`;
  return layout(ctx, {
    title: p.title, desc: p.desc, body, preload: preloadImg(PRODUCT_IMG[key], '(min-width: 960px) 45vw, 100vw'),
    ogImage: config.siteUrl + imgSrc(PRODUCT_IMG[key], 1600),
    schema: [crumbSchema(ctx, cr), serviceSchema(ctx, key), faqSchema(p.faq)],
  });
}

// ------------------------------------------------------------ SPACES (tổng quan giải pháp)
function spaces(ctx) {
  const { t, lang } = ctx;
  const s = t.pages.spaces;
  const c = t.common;
  const rows = [[c.idealFor, 'idealFor'], [c.term, 'term'], [c.access, 'access']];
  const table = `<div class="table-wrap"><table class="compare">
    <thead><tr><th scope="col"><span class="sr-only">${esc(s.compareTitle)}</span></th>${PRODUCTS.map((k) => `<th scope="col"><a href="${path(k, lang)}">${img(PRODUCT_IMG[k], '', { sizes: '240px' })}<span>${esc(t.products[k].name)}</span></a></th>`).join('')}</tr></thead>
    <tbody>
      ${rows.map(([lbl, f]) => `<tr><th scope="row">${esc(lbl)}</th>${PRODUCTS.map((k) => `<td>${esc(t.products[k][f])}</td>`).join('')}</tr>`).join('')}
      <tr><th scope="row">${esc(c.price)}</th>${PRODUCTS.map((k) => `<td><strong>${esc(price(ctx, k))}</strong></td>`).join('')}</tr>
      <tr><td></td>${PRODUCTS.map((k) => `<td><a class="btn btn-outline btn-sm" href="${path(k, lang)}">${esc(t.pages.home.ladder.more)}</a></td>`).join('')}</tr>
    </tbody></table></div><p class="note">${esc(c.vatExcl)}</p>`;
  const body = `
${heroSplit(ctx, { image: 'difference', h1: s.h1, sub: s.sub, text: s.text, crumbs: crumbs(ctx, 'spaces'), ctas: [quoteBtn(t.nav.consult, '', '', 'btn-primary'), tourBtn(ctx, 'btn-outline')] })}
<div id="pricing"></div>
${section(`${secTitle(s.compareTitle, s.compareSub)}${table}`)}
${section(`${secTitle(t.pages.home.reasonsTitle)}${checkGrid(t.pages.home.reasons)}`, 'section--tint')}
${nextStep(ctx, { title: s.nextTitle, text: s.nextText, ctas: [tourBtn(ctx), quoteBtn(t.nav.consult, '', '', 'btn-outline')] })}`;
  return layout(ctx, { title: s.title, desc: s.desc, body, schema: [crumbSchema(ctx, crumbs(ctx, 'spaces')), {
    '@type': 'ItemList', itemListElement: PRODUCTS.map((k, i) => ({ '@type': 'ListItem', position: i + 1, url: absUrl(k, lang), name: t.products[k].name })),
  }] });
}

// ------------------------------------------------------------ COMMUNITY
function community(ctx) {
  const { t, lang } = ctx;
  const p = t.pages.community;
  const body = `
${heroSplit(ctx, { image: 'event-1', h1: p.h1, sub: p.sub, text: p.text, crumbs: crumbs(ctx, 'community'), ctas: [btn(path('meeting', lang), t.nav.meeting, 'btn-primary')] })}
${section(`${secTitle(t.values.title, t.values.sub)}${iconColumns(t.values.items, ['meeting', 'mic', 'key', 'office'])}`)}
${section(`${secTitle(p.eventsTitle)}${eventsGrid(ctx)}`, 'section--tint')}
${section(`${secTitle(p.voicesTitle)}${testimonials(ctx)}`)}
${ctaBanner(ctx, { title: p.ctaTitle, text: p.ctaText, image: 'event-4', ctas: [btn(`${path('meeting', lang)}#form`, t.common.requestBooking, 'btn-white')] })}`;
  return layout(ctx, { title: p.title, desc: p.desc, body, ogImage: config.siteUrl + imgSrc('event-1', 1600), schema: [crumbSchema(ctx, crumbs(ctx, 'community'))] });
}

// ------------------------------------------------------------ TOUR & CONTACT
function formPage(ctx, key, type, side) {
  const p = ctx.t.pages[key];
  const body = `
<section class="form-page"><div class="container form-page__grid">
  <div>
    ${breadcrumb(ctx, crumbs(ctx, key))}
    ${h1Words(p.h1)}
    <p class="lead">${esc(p.sub)}</p>
    ${side}
  </div>
  <div class="form-card" id="form">${leadForm(ctx, type)}</div>
</div></section>
${section(mapEmbed(ctx), 'section--top0')}`;
  return layout(ctx, {
    title: p.title, desc: p.desc, body,
    schema: [crumbSchema(ctx, crumbs(ctx, key)), ...(key === 'contact' ? [{ '@type': 'ContactPage', name: p.h1, url: absUrl('contact', ctx.lang), about: { '@id': `${config.siteUrl}/#business` } }] : [])],
  });
}
const tour = (ctx) => formPage(ctx, 'tour', 'tour', `<h2 class="label">${esc(ctx.t.pages.tour.expectTitle)}</h2>${checklist(ctx.t.pages.tour.expect)}`);
const contact = (ctx) => formPage(ctx, 'contact', 'contact', contactCards(ctx));

// ------------------------------------------------------------ FAQ
function faq(ctx) {
  const { t, lang } = ctx;
  const p = t.pages.faq;
  const groups = [{ title: p.general, items: t.faqGeneral }, ...PRODUCTS.map((k) => ({ title: t.products[k].name, items: t.pages[k].faq, href: path(k, lang) }))];
  const body = `
${pageBand(ctx, { h1: p.h1, sub: p.sub, crumbs: crumbs(ctx, 'faq') })}
<section class="section"><div class="container container-md">
  ${groups.map((g) => `<div class="faq-group"><h2>${g.href ? `<a href="${g.href}">${esc(g.title)}</a>` : esc(g.title)}</h2>${faqList(g.items)}</div>`).join('')}
</div></section>
${nextStep(ctx, { title: p.nextTitle, text: p.nextText, ctas: [callBtn(ctx, 'btn-primary'), btn(config.contact.zalo, t.common.zalo, 'btn-outline', ' target="_blank" rel="noopener"')] })}`;
  // Schema FAQ chỉ gồm câu hỏi chung (câu hỏi từng dịch vụ đã khai ở trang dịch vụ đó)
  return layout(ctx, { title: p.title, desc: p.desc, body, schema: [crumbSchema(ctx, crumbs(ctx, 'faq')), faqSchema(t.faqGeneral)] });
}

// ------------------------------------------------------------ THANK YOU
function thanks(ctx) {
  const { t, lang } = ctx;
  const p = t.pages.thanks;
  const body = `
<section class="section thanks"><div class="container container-md center">
  <div class="thanks__icon">${icon('check')}</div>
  <h1 data-thanks-title>${esc(p.h1)}</h1><p class="lead" data-thanks-sub>${esc(p.sub)}</p>
  ${Object.entries(p.variants || {}).map(([k, v]) => `<div data-thanks="${k}" data-title="${esc(v.h1)}" data-sub="${esc(v.sub)}" hidden>
    <h2 class="thanks__next">${esc(p.nextTitle)}</h2>
    <ol class="thanks__steps">${v.steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>
    <p class="thanks__more"><a class="link-arrow" href="${v.to === 'map' ? config.address.mapsLink : path(v.to, lang)}"${v.to === 'map' ? ' target="_blank" rel="noopener"' : ''}>${esc(v.link)} ${icon('chevronRight')}</a></p>
  </div>`).join('')}
  <div class="btn-row center">${btn(`tel:${config.contact.phone}`, `${t.common.call} ${config.contact.phoneDisplay}`)}${btn(config.contact.zalo, t.common.zalo, 'btn-outline', ' target="_blank" rel="noopener"')}</div>
</div></section>
${section(solutionsList(ctx), 'section--tint')}`;
  return layout(ctx, { title: p.title, desc: p.desc, body });
}

// ------------------------------------------------------------ LEGAL
function legal(ctx, key) {
  const p = ctx.t.pages[key];
  const body = `
${pageBand(ctx, { h1: p.h1, sub: p.updated, crumbs: crumbs(ctx, key) })}
<section class="section"><div class="container container-md prose">
  ${p.sections.map((s) => `<h2>${esc(s.h)}</h2><p>${esc(s.p)}</p>`).join('')}
</div></section>`;
  return layout(ctx, { title: p.title, desc: p.desc, body, schema: [crumbSchema(ctx, crumbs(ctx, key))] });
}

// ------------------------------------------------------------ 404
export function notFound(ctx) {
  const { t, dicts } = ctx;
  const p = t.pages.notFound;
  const body = `
<section class="section thanks"><div class="container container-md center">
  <p class="big-404">404</p>
  <h1>${esc(p.h1)}</h1>
  <p class="lead">${esc(p.sub)}</p>
  <div class="btn-row center">${config.languages.map((l) => btn(path('home', l), dicts[l].common.backHome, l === ctx.lang ? 'btn-primary' : 'btn-outline')).join('')}</div>
</div></section>
${section(solutionsList(ctx), 'section--tint')}`;
  return layout(ctx, { title: p.title, desc: p.sub, body });
}

// ------------------------------------------------------------ BLOG / TIN TỨC (nội dung do admin viết qua /admin)
function blogIndex(ctx) {
  const { t, lang } = ctx;
  const b = t.pages.blog;
  const posts = ctx.posts?.[lang] || [];
  const used = Object.keys(b.categories).filter((c) => posts.some((p) => p.category === c));
  const chips = used.length > 1 ? `<div class="cat-chips" data-cat-filter>
    <button type="button" class="city-pill" aria-pressed="true" data-cat="all">${esc(b.allCats)}</button>
    ${used.map((c) => `<button type="button" class="city-pill" aria-pressed="false" data-cat="${c}">${esc(b.categories[c])}</button>`).join('')}
  </div>` : '';
  const list = posts.length
    ? `${chips}<h2 class="sr-only">${esc(b.listTitle)}</h2><div class="post-grid">${posts.map((p, i) => postCard(ctx, p, { featured: i === 0 })).join('')}</div>`
    : `<div class="empty-state"><p>${esc(b.empty)}</p>${btn(path('blog', 'vi'), b.viewVi, 'btn-outline')}</div>`;
  const body = `
${pageBand(ctx, { h1: b.h1, sub: b.sub, crumbs: crumbs(ctx, 'blog') })}
${section(list)}
${nextStep(ctx, { title: b.ctaTitle, text: b.ctaText, ctas: [tourBtn(ctx)] })}`;
  // hreflang chỉ trỏ tới bản Tin tức có bài (bản trống là noindex)
  ctx.altLangs = config.languages.filter((l) => (ctx.posts?.[l] || []).length);
  return layout(ctx, {
    title: b.title, desc: b.desc, body, noindex: !posts.length,
    schema: [crumbSchema(ctx, crumbs(ctx, 'blog')), { '@type': 'Blog', name: b.h1, url: absUrl('blog', lang), inLanguage: t.lang.html }],
  });
}

export function blogPost(ctx, post, related) {
  const { t, lang } = ctx;
  const b = t.pages.blog;
  const cr = [...crumbs(ctx, 'blog'), { name: post.title, href: post.url, key: 'blog' }];
  const body = `
<article class="post">
  <header class="post__head"><div class="container container-md">
    ${breadcrumb(ctx, cr)}
    ${post.category && b.categories[post.category] ? `<p class="post-cat">${esc(b.categories[post.category])}</p>` : ''}
    ${h1Words(post.title)}
    <p class="post-meta"><time datetime="${post.date}">${esc(fmtDate(lang, post.date))}</time><span>${post.readMin} ${esc(b.minRead)}</span></p>
  </div></header>
  ${post.cover ? `<div class="container container-md"><div class="post__cover">${img(post.cover, post.title, { eager: true, sizes: '(min-width: 960px) 900px, 100vw' })}</div></div>` : ''}
  <div class="container container-md"><div class="prose post__body">${post.html}</div>
    <aside class="post__cta"><div><h2>${esc(b.ctaTitle)}</h2><p>${esc(b.ctaText)}</p></div>${tourBtn(ctx)}</aside>
    <a class="link-back" href="${path('blog', lang)}">← ${esc(b.back)}</a>
  </div>
</article>
${related.length ? section(`${secTitle(b.related)}<div class="post-grid post-grid--3">${related.map((p) => postCard(ctx, p)).join('')}</div>`, 'section--tint') : ''}`;
  // Schema chỉ dùng crumb 2 cấp (Trang chủ › Tin tức) + BlogPosting
  return layout(ctx, {
    // Tiêu đề dài thì bỏ hậu tố để Google không cắt chữ
    title: post.metaTitle || ([...post.title].length > 55 ? post.title : `${post.title} | Cobi Work`), desc: post.metaDescription || post.excerpt || b.desc, body, ogType: 'article', noindex: post.noindex,
    ogImage: post.cover ? (post.cover.startsWith('http') ? post.cover : config.siteUrl + imgSrc(post.cover, 1600)) : undefined,
    schema: [crumbSchema(ctx, crumbs(ctx, 'blog')), {
      '@type': 'BlogPosting', headline: post.title, description: post.excerpt || '', datePublished: post.date, dateModified: post.date,
      inLanguage: t.lang.html, mainEntityOfPage: config.siteUrl + post.url,
      ...(post.cover && { image: post.cover.startsWith('http') ? post.cover : config.siteUrl + imgSrc(post.cover, 1600) }),
      author: { '@id': `${config.siteUrl}/#business` }, publisher: { '@id': `${config.siteUrl}/#business` },
    }],
  });
}

export const pages = {
  home, blog: blogIndex, spaces, location, longhau, community, tour, contact, faq, thanks,
  office: (ctx) => productPage(ctx, 'office'),
  coworking: (ctx) => productPage(ctx, 'coworking'),
  meeting: (ctx) => productPage(ctx, 'meeting'),
  daypass: (ctx) => productPage(ctx, 'daypass'),
  privacy: (ctx) => legal(ctx, 'privacy'),
  terms: (ctx) => legal(ctx, 'terms'),
};
