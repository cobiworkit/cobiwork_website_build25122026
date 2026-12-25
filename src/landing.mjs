// Landing page chiến dịch do COBI WORK Platform xuất ra (content/landing/<lang>/<slug>.json).
// Chỉ dùng lại các khối giao diện sẵn có của website để landing page cùng phong cách.
import { langPrefix } from './routes.mjs';
import { layout } from './layout.mjs';
import { esc, img, btn, quoteBtn, secTitle, heroPhoto, pageBand, iconColumns, statsStrip, faqSection, leadForm } from './components.mjs';

export const landingPath = (lang, slug) => `${langPrefix(lang)}/lp/${slug}/`;

const section = (inner, cls = '') => `<section class="section ${cls}"><div class="container">${inner}</div></section>`;

function block(ctx, s) {
  switch (s.type) {
    case 'benefits':
      return section(`${s.title ? secTitle(s.title) : ''}${iconColumns((s.items || []).map((i) => ({ t: i.title, d: i.text })))}`);
    case 'content':
      return `<section class="section"><div class="container container-md">${s.title ? `<h2>${esc(s.title)}</h2>` : ''}<div class="prose">${s.html || ''}</div></div></section>`;
    case 'gallery':
      return section(`${s.title ? secTitle(s.title) : ''}<div class="lp-gallery">${(s.images || [])
        .filter((g) => g.src)
        .map((g) => `<figure>${img(g.src, g.alt || '', { sizes: '(min-width: 900px) 33vw, 100vw' })}</figure>`)
        .join('')}</div>`);
    case 'stats':
      return statsStrip((s.items || []).map((i) => ({ v: i.value, l: i.label })));
    case 'faq':
      return faqSection(ctx, s.items || [], { title: s.title });
    case 'form':
      return `<section class="section section--tint" id="form"><div class="container container-md">
        ${secTitle(s.title || ctx.t.form.titles[s.formType] || '', s.sub || '')}
        <div class="form-card">${leadForm(ctx, s.formType || 'quote')}</div>
      </div></section>`;
    default:
      return '';
  }
}

export function landingPage(ctx, lp) {
  const h = lp.hero || {};
  const type = h.formType || 'quote';
  const hasForm = (lp.sections || []).some((s) => s.type === 'form');
  const label = h.ctaLabel || ctx.t.form.titles[type] || ctx.t.common.talkToUs;
  // Nút đầu trang: báo giá mở popup; các loại khác cuộn tới form trên trang
  const cta = type === 'quote' ? quoteBtn(label, '', '', 'btn-white btn-caps') : btn('#form', label, 'btn-white btn-caps');
  const hero = h.image
    ? heroPhoto(ctx, { image: h.image, h1: lp.title, sub: h.sub, ctas: [cta] })
    : pageBand(ctx, { h1: lp.title, sub: h.sub }).replace(
        '</div></section>',
        `<div class="btn-row lp-hero-cta">${type === 'quote' ? quoteBtn(label, '', '', 'btn-primary btn-caps') : btn('#form', label, 'btn-primary btn-caps')}</div></div></section>`,
      );
  const body = `${hero}
${(lp.sections || []).map((s) => block(ctx, s)).join('\n')}
${hasForm || type === 'quote' ? '' : block(ctx, { type: 'form', formType: type })}`;
  return layout(ctx, {
    title: lp.seo?.title || `${lp.title} | Cobi Work`,
    desc: lp.seo?.description || h.sub || '',
    body,
    ogImage: lp.seo?.image || (h.image && h.image.startsWith('http') ? h.image : undefined),
    noindex: Boolean(lp.seo?.noindex),
  });
}
