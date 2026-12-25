/* Cobi Work — tương tác trang + đo lường quảng cáo + gửi lead */
(function () {
  'use strict';
  var C = window.COBI || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var store = {
    get: function (k, session) { try { return (session ? sessionStorage : localStorage).getItem(k); } catch (e) { return null; } },
    set: function (k, v, session) { try { (session ? sessionStorage : localStorage).setItem(k, v); } catch (e) {} },
  };

  // ------------------------------------------------------------ tracking helpers
  window.dataLayer = window.dataLayer || [];
  function track(event, params) {
    params = params || {};
    params.event = event;
    params.page_language = C.lang;
    window.dataLayer.push(params);
  }
  function fb(type, name, params) { if (typeof window.fbq === 'function') window.fbq(type, name, params || {}); }
  function tt(name, params) { if (window.ttq && typeof window.ttq.track === 'function') window.ttq.track(name, params || {}); }

  // ------------------------------------------------------------ header
  var header = $('[data-header]');
  var onScroll = function () { if (header) header.classList.toggle('is-scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // dropdowns (Không gian, Ngôn ngữ)
  function closeAll(except) {
    $$('.dd.is-open').forEach(function (d) {
      if (d === except) return;
      d.classList.remove('is-open');
      var b = $('.dd-toggle', d); if (b) b.setAttribute('aria-expanded', 'false');
    });
  }
  $$('.dd').forEach(function (dd) {
    var btn = $('.dd-toggle', dd);
    if (!btn) return;
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = !dd.classList.contains('is-open');
      closeAll(dd);
      dd.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
    if (window.matchMedia('(hover: hover)').matches && dd.closest('.main-nav')) {
      var t;
      dd.addEventListener('mouseenter', function () { clearTimeout(t); closeAll(dd); dd.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); });
      dd.addEventListener('mouseleave', function () { t = setTimeout(function () { dd.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); }, 150); });
    }
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.dd')) closeAll(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(); });

  // mobile menu
  var toggle = $('.nav-toggle');
  var mnav = $('#mobile-nav');
  if (toggle && mnav) {
    toggle.addEventListener('click', function () {
      var open = mnav.hasAttribute('hidden');
      if (open) mnav.removeAttribute('hidden'); else mnav.setAttribute('hidden', '');
      toggle.setAttribute('aria-expanded', String(open));
      if (header) header.classList.toggle('menu-open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    });
    var closeMenu = function () { mnav.setAttribute('hidden', ''); toggle.setAttribute('aria-expanded', 'false'); if (header) header.classList.remove('menu-open'); document.body.style.overflow = ''; };
    $$('a', mnav).forEach(function (a) { a.addEventListener('click', closeMenu); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !mnav.hasAttribute('hidden')) { closeMenu(); toggle.focus(); } });
  }

  // ------------------------------------------------------------ CHUYỂN ĐỘNG (chỉ dùng transform/opacity/clip-path)
  // Tắt hoàn toàn khi người dùng chọn giảm chuyển động. Lớp .motion chỉ được gắn khi script chạy,
  // nên nếu JS lỗi thì nội dung vẫn hiện bình thường.
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canMotion = !reduceMotion && 'IntersectionObserver' in window;
  window.__cobiMotion = true;
  if (canMotion) document.documentElement.classList.add('motion'); else document.documentElement.classList.remove('motion');

  // Tách tiêu đề thành từng chữ để chữ trồi lên lần lượt từ dưới mặt nạ
  function splitWords(el) {
    if (!el || el.dataset.split || el.children.length) return;
    var text = el.textContent.trim(); el.dataset.split = '1';
    el.setAttribute('aria-label', text);
    el.textContent = '';
    text.split(/\s+/).forEach(function (w, i) {
      var outer = document.createElement('span'); outer.className = 'w'; outer.setAttribute('aria-hidden', 'true');
      var inner = document.createElement('span'); inner.textContent = w; inner.style.setProperty('--wi', Math.min(i, 14));
      outer.appendChild(inner); el.appendChild(outer); el.appendChild(document.createTextNode(' '));
    });
  }
  // Đếm số liệu tăng dần (giữ nguyên định dạng gốc: 7.300 m², 150+, 99K; bỏ qua dạng 24/7)
  function countUp(el) {
    var raw = el.textContent, m = raw.match(/^([^\d]*)(\d[\d.,]*)(.*)$/);
    if (!m || raw.indexOf('/') > -1) return;
    var sep = /\d[.,]\d{3}/.test(m[2]) ? m[2].replace(/\d/g, '').charAt(0) : '';
    var target = parseInt(m[2].replace(/[.,]/g, ''), 10), t0 = null, dur = 1400;
    var fmt = function (n) { var s = String(n); return sep ? s.replace(/\B(?=(\d{3})+(?!\d))/g, sep) : s; };
    el.setAttribute('aria-label', raw);
    var step = function (ts) {
      if (!t0) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = m[1] + fmt(Math.round(target * e)) + m[3];
      if (p < 1) requestAnimationFrame(step); else el.textContent = raw;
    };
    requestAnimationFrame(step);
  }

  if (canMotion) {
    // tiêu đề trang Cảm ơn (tiêu đề khu chỉ hiện mờ nhẹ, không tách chữ)
    // (tiêu đề trang Cảm ơn được đổi theo loại yêu cầu ở cuối file nên không tách chữ)
    $$('.sec-title').forEach(function (t) { t.classList.add('reveal'); });
    // ảnh lộ dần qua mặt nạ
    $$('.voices-split__img, .start__img, .loc-card__img, .sol-card__img, .type-card__img, .event__img, .offer__img, .day__shot-m, .place picture, .day__media, .post-card__img, .wtabs__img, .mcard, .scar__item, .proof__img')
      .forEach(function (m) { m.classList.add('rv-mask', 'reveal'); });
    // con số, chữ cạnh ảnh và logo khách hiện dần lần lượt
    $$('.stats li, .members__list li, .proof__text, .wtabs__text').forEach(function (el) { el.classList.add('reveal'); });
    // độ trễ lần lượt cho các phần tử cùng nhóm
    $$('.reveal').forEach(function (el) {
      var sibs = Array.prototype.filter.call(el.parentElement.children, function (c) { return c.classList.contains('reveal'); });
      el.style.setProperty('--d', (Math.min(sibs.indexOf(el), 5) * 90) + 'ms');
    });
  }

  if (canMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-visible');
        if (en.target.classList.contains('stat')) { var dd = $('dd', en.target); if (dd) countUp(dd); }
        if (en.target.parentElement && en.target.parentElement.classList.contains('stats')) { var st = $('strong', en.target); if (st) countUp(st); }
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('.reveal, .rv-words').forEach(function (el) { io.observe(el); });
  } else {
    $$('.reveal').forEach(function (el) { el.classList.add('is-visible'); });
  }

  // ------------------------------------------------------------ popup báo giá (nút có data-quote)
  var quoteModal = $('#quote-modal');
  function bucket(n) { n = +n || 0; return n <= 1 ? '1' : n <= 5 ? '2-5' : n <= 15 ? '6-15' : n <= 30 ? '16-30' : '30+'; }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-quote]');
    if (!b || !quoteModal || typeof quoteModal.showModal !== 'function') return;
    e.preventDefault();
    var form = $('form', quoteModal);
    if (b.dataset.quote) form.elements.interest.value = b.dataset.quote;
    if (b.dataset.size) form.elements.teamSize.value = bucket(b.dataset.size);
    if (b.dataset.branch && form.elements.branch) form.elements.branch.value = b.dataset.branch;
    quoteModal.showModal();
    track('quote_open', { workspace_type: b.dataset.quote || 'general' });
  });
  $$('dialog').forEach(function (d) {
    d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
  });

  // bộ đếm quy mô đội ngũ trên thẻ không gian
  $$('[data-stepper]').forEach(function (s) {
    var out = $('output', s), qb = s.parentNode.querySelector('[data-quote]');
    $$('[data-step]', s).forEach(function (b) {
      b.addEventListener('click', function () {
        var v = Math.max(1, Math.min(200, (+out.textContent || 1) + (+b.dataset.step)));
        out.textContent = v;
        if (qb) qb.dataset.size = v;
      });
    });
  });

  // lọc chi nhánh theo khu vực (trang chủ)
  $$('[data-city-filter]').forEach(function (box) {
    var pills = $$('[data-city]', box), cards = $$('.loc-card[data-city]', box.parentNode);
    pills.forEach(function (p) {
      p.addEventListener('click', function () {
        pills.forEach(function (x) { x.setAttribute('aria-pressed', String(x === p)); });
        cards.forEach(function (c) { c.hidden = p.dataset.city !== 'all' && c.dataset.city !== p.dataset.city; });
      });
    });
  });

  // lọc bài viết theo chuyên mục (trang Tin tức)
  $$('[data-cat-filter]').forEach(function (box) {
    var pills = $$('[data-cat]', box), cards = $$('.post-card[data-cat]', box.parentNode);
    pills.forEach(function (p) {
      p.addEventListener('click', function () {
        pills.forEach(function (x) { x.setAttribute('aria-pressed', String(x === p)); });
        cards.forEach(function (c) { c.hidden = p.dataset.cat !== 'all' && c.dataset.cat !== p.dataset.cat; });
      });
    });
  });

  // tour 360°: link nhúng -> iframe; ảnh panorama -> trình xem Pannellum (tải khi cần)
  var tourModal = $('#tour-modal');
  function loadPannellum(cb) {
    if (window.pannellum) return cb();
    var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'https://cdnjs.cloudflare.com/ajax/libs/pannellum/2.5.6/pannellum.css'; document.head.appendChild(css);
    var js = document.createElement('script'); js.src = 'https://cdnjs.cloudflare.com/ajax/libs/pannellum/2.5.6/pannellum.js'; js.onload = cb; document.head.appendChild(js);
  }
  $$('[data-tour360]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (!tourModal) return;
      var src = b.dataset.tour360, frame = $('[data-tour-frame]', tourModal);
      frame.innerHTML = '';
      tourModal.showModal();
      track('tour360_open', { src: src });
      if (/\.(jpe?g|webp|png)(\?|$)/i.test(src)) {
        var holder = document.createElement('div'); holder.id = 'pano'; holder.style.cssText = 'width:100%;height:100%';
        frame.appendChild(holder);
        loadPannellum(function () { window.pannellum.viewer('pano', { type: 'equirectangular', panorama: src, autoLoad: true, autoRotate: -2, showControls: true }); });
      } else {
        var f = document.createElement('iframe'); f.src = src; f.allow = 'fullscreen; xr-spatial-tracking; gyroscope; accelerometer'; f.allowFullscreen = true; f.title = '360°';
        frame.appendChild(f);
      }
    });
  });
  if (tourModal) tourModal.addEventListener('close', function () { $('[data-tour-frame]', tourModal).innerHTML = ''; });

  // ------------------------------------------------------------ tab (trang địa điểm)
  $$('[data-tabs]').forEach(function (box) {
    var tabs = $$('[role="tab"]', box);
    function select(tab) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      $$('.reveal', box).forEach(function (el) { el.classList.add('is-visible'); });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (d) { var n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); select(n); }
      });
    });
    var hash = location.hash.replace('#', '');
    var fromHash = tabs.find(function (t) { return t.id === 'tab-' + hash; });
    if (fromHash) { select(fromHash); setTimeout(function () { box.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 200); }
  });

  // ------------------------------------------------------------ xem ảnh toàn màn hình
  var galModal = $('#gallery-modal');
  $$('[data-gallery]').forEach(function (g) {
    var list = g.dataset.gallery.split('|'), idx = 0;
    var imgEl = galModal && $('[data-gal-img]', galModal), count = galModal && $('[data-gal-count]', galModal);
    function show(i) { idx = (i + list.length) % list.length; imgEl.src = list[idx]; count.textContent = (idx + 1) + ' / ' + list.length; }
    $$('[data-open]', g).forEach(function (b) {
      b.addEventListener('click', function () { if (!galModal) return; show(+b.dataset.open); galModal.showModal(); });
    });
    if (galModal) {
      $$('[data-gal]', galModal).forEach(function (b) { b.addEventListener('click', function (e) { e.stopPropagation(); show(idx + (+b.dataset.gal)); }); });
      galModal.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') show(idx + 1); if (e.key === 'ArrowLeft') show(idx - 1); });
    }
  });

  // ------------------------------------------------------------ xem tất cả tiện nghi
  $$('[data-amen]').forEach(function (box) {
    var btn = $('[data-amen-toggle]', box), label = $('span', btn);
    btn.addEventListener('click', function () {
      var open = box.classList.toggle('is-open');
      $$('.amen__extra', box).forEach(function (li) { li.hidden = !open; });
      label.textContent = open ? btn.dataset.less : btn.dataset.more;
    });
  });

  // ------------------------------------------------------------ ảnh hiện dần khi tải xong (ảnh đã có trong cache hiện ngay)
  $$('main img:not([data-portal-src])').forEach(function (im) {
    if (im.complete && im.naturalWidth) return;
    im.classList.add('is-pending');
    var done = function () { im.classList.remove('is-pending'); };
    im.addEventListener('load', done, { once: true });
    im.addEventListener('error', done, { once: true });
  });

  // Ảnh xếp chồng (Một ngày tại Cobi) và dải ảnh chạy ngang nằm ngoài vùng nhìn theo chiều ngang/độ mờ,
  // trình duyệt không tự tải ảnh lazy của chúng -> tải sẵn khi khối sắp vào màn hình.
  if ('IntersectionObserver' in window) {
    var preIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        $$('img[loading="lazy"]', en.target).forEach(function (im) { im.loading = 'eager'; });
        preIo.unobserve(en.target);
      });
    }, { rootMargin: '800px 0px' });
    $$('[data-day]').forEach(function (el) { preIo.observe(el); });
  }

  // ------------------------------------------------------------ parallax: ảnh nền trôi chậm hơn nội dung (máy tính)
  // Độ lệch tính theo vị trí khối so với giữa màn hình, chỉ cập nhật khi khối đang hiện.
  var parallaxEls = $$('[data-parallax]');
  if (parallaxEls.length && !reduceMotion && window.matchMedia('(min-width: 900px)').matches) {
    var ticking = false;
    var applyParallax = function () {
      var vh = window.innerHeight;
      parallaxEls.forEach(function (el) {
        var box = el.parentElement.getBoundingClientRect();
        if (box.bottom < -50 || box.top > vh + 50) return;
        var speed = parseFloat(el.dataset.parallax) || 0.18;
        var off = -(box.top + box.height / 2 - vh / 2) * speed;
        if (el.classList.contains('hero-home__track')) off = Math.max(0, window.scrollY * speed); // hero: chỉ trôi xuống
        el.style.transform = 'translate3d(0,' + off.toFixed(1) + 'px,0)';
      });
      ticking = false;
    };
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(applyParallax); } }, { passive: true });
    applyParallax();
  }

  // ------------------------------------------------------------ "Một ngày tại Cobi Work": đổi ảnh & mốc giờ theo bước đang đọc
  $$('[data-day]').forEach(function (box) {
    var steps = $$('[data-day-step]', box), shots = $$('[data-day-shot]', box), clock = $('[data-day-clock]', box);
    if (!('IntersectionObserver' in window) || !steps.length) return;
    var setActive = function (i) {
      steps.forEach(function (s, k) { s.classList.toggle('is-active', k === i); });
      shots.forEach(function (s, k) { s.classList.toggle('is-active', k === i); });
      if (clock) clock.textContent = $('time', steps[i]).textContent;
    };
    // Chọn bước có tâm gần giữa màn hình nhất (ổn định cả khi cuộn nhanh / nhảy bằng liên kết)
    var current = 0;
    var pick = function () {
      var mid = window.innerHeight / 2, best = 0, bestD = Infinity;
      steps.forEach(function (s, k) { var r = s.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - mid); if (d < bestD) { bestD = d; best = k; } });
      if (best !== current) { current = best; setActive(best); }
    };
    var obs = new IntersectionObserver(pick, { threshold: [0, .25, .5, .75, 1] });
    steps.forEach(function (s) { obs.observe(s); });
    var dayTick = false;
    window.addEventListener('scroll', function () {
      if (dayTick) return;
      var r = box.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      dayTick = true;
      requestAnimationFrame(function () { pick(); dayTick = false; });
    }, { passive: true });
  });

  // ------------------------------------------------------------ slider đánh giá
  $$('[data-slider]').forEach(function (slider) {
    var slides = $$('[data-slide]', slider), dots = $$('[data-goto]', slider), idx = 0, timer;
    if (slides.length < 2) return;
    function go(i) {
      slides[idx].classList.remove('is-active'); slides[idx].setAttribute('aria-hidden', 'true'); dots[idx].removeAttribute('aria-current');
      idx = (i + slides.length) % slides.length;
      slides[idx].classList.add('is-active'); slides[idx].removeAttribute('aria-hidden'); dots[idx].setAttribute('aria-current', 'true');
    }
    function auto() { clearInterval(timer); timer = setInterval(function () { go(idx + 1); }, 8000); }
    dots.forEach(function (d) { d.addEventListener('click', function () { go(+d.dataset.goto); auto(); }); });
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) auto();
  });

  // ------------------------------------------------------------ UTM / click-id attribution
  var ATTR_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'gbraid', 'wbraid', 'fbclid', 'ttclid', 'zarsrc'];
  var params = new URLSearchParams(location.search);
  var current = {};
  ATTR_KEYS.forEach(function (k) { if (params.get(k)) current[k] = params.get(k); });
  if (Object.keys(current).length) {
    current.landing_page = location.pathname;
    store.set('cobi_last_touch', JSON.stringify(current));
    if (!store.get('cobi_first_touch')) store.set('cobi_first_touch', JSON.stringify(current));
  }
  if (!store.get('cobi_referrer', true)) store.set('cobi_referrer', document.referrer || '(direct)', true);
  if (!store.get('cobi_landing', true)) store.set('cobi_landing', location.pathname + location.search, true);
  function attribution() {
    var last = {}, first = {};
    try { last = JSON.parse(store.get('cobi_last_touch') || '{}'); first = JSON.parse(store.get('cobi_first_touch') || '{}'); } catch (e) {}
    var out = {};
    ATTR_KEYS.forEach(function (k) { if (last[k]) out[k] = last[k]; });
    out.first_source = [first.utm_source, first.utm_medium, first.utm_campaign].filter(Boolean).join(' / ');
    out.referrer = store.get('cobi_referrer', true) || document.referrer;
    out.landing_page = store.get('cobi_landing', true) || '';
    return out;
  }

  // ------------------------------------------------------------ click tracking (gọi, Zalo, WhatsApp, email)
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href');
    var type = /^tel:/.test(href) ? 'call' : /zalo\.me/.test(href) ? 'zalo' : /wa\.me|whatsapp/.test(href) ? 'whatsapp' : /^mailto:/.test(href) ? 'email' : null;
    if (!type) return;
    var where = a.closest('header') ? 'header' : a.closest('footer') ? 'footer' : a.closest('.mobile-cta,.float-contact') ? 'sticky' : 'content';
    track('click_' + type, { link_url: href, link_location: where });
    // tương thích GTM của cobiwork.vn cũ: chuyển đổi "Gọi điện từ web" kích hoạt bằng phone_click {click_location}
    if (type === 'call') track('phone_click', { click_location: where });
    fb('track', 'Contact', { content_category: type });
    tt('Contact', { content_type: type });
  });

  // ------------------------------------------------------------ ô tìm không gian (trang chủ)
  var finder = $('[data-finder]');
  if (finder && C.paths) {
    finder.addEventListener('submit', function (e) {
      e.preventDefault();
      var need = finder.elements.need.value, branch = finder.elements.branch.value, size = finder.elements.size.value;
      track('finder_search', { workspace_type: need, branch: branch, team_size: size });
      // mở trang dịch vụ đã chọn; quy mô được điền sẵn vào form báo giá ở trang đó
      var url = C.paths[need] + '?size=' + encodeURIComponent(size);
      location.href = url;
    });
  }

  // ------------------------------------------------------------ forms
  var today = new Date();
  var iso = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  $$('input[data-min-today]').forEach(function (i) { i.min = iso; });

  // điền sẵn từ URL (?size=2-5&interest=office&plan=hot-desk)
  $$('[data-lead-form]').forEach(function (form) {
    ['size:teamSize', 'interest:interest', 'branch:branch', 'date:date'].forEach(function (pair) {
      var p = pair.split(':'), v = params.get(p[0]), el = form.querySelector('[name="' + p[1] + '"]');
      if (v && el) el.value = v;
    });
  });

  var PHONE_RE = /^\+?[0-9\s().-]{8,20}$/;
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function setError(el, msg) {
    var f = el.closest('.field');
    if (!f) return;
    var err = $('.field-error', f);
    if (msg) {
      f.classList.add('has-error');
      el.setAttribute('aria-invalid', 'true');
      if (!err) { err = document.createElement('span'); err.className = 'field-error'; err.id = el.id + '-err'; f.appendChild(err); el.setAttribute('aria-describedby', err.id); }
      err.textContent = msg;
    } else {
      f.classList.remove('has-error');
      el.removeAttribute('aria-invalid');
      if (err) err.remove();
    }
  }

  function validate(form) {
    var ok = true, first = null;
    $$('input, select, textarea', form).forEach(function (el) {
      if (el.type === 'hidden' || el.closest('.hp')) return;
      var v = (el.value || '').trim(), msg = '';
      if (el.required && !v) msg = C.msg.required;
      else if (v && el.type === 'tel' && (!PHONE_RE.test(v) || v.replace(/\D/g, '').length < 9)) msg = C.msg.phone;
      else if (v && el.type === 'email' && !EMAIL_RE.test(v)) msg = C.msg.email;
      setError(el, msg);
      if (msg) { ok = false; if (!first) first = el; }
    });
    if (first) first.focus();
    return ok;
  }

  $$('[data-lead-form]').forEach(function (form) {
    var started = false;
    form.addEventListener('input', function (e) {
      if (!started) { started = true; track('form_start', { form_type: form.dataset.leadForm }); }
      if (e.target.closest('.has-error')) setError(e.target, '');
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var errBox = $('.form-error', form);
      if (errBox) errBox.hidden = true;
      if (form.elements.website && form.elements.website.value) return; // bot
      if (!validate(form)) return;

      var type = form.dataset.leadForm;
      var data = new FormData(form);
      data.delete('website');
      var attr = attribution();
      Object.keys(attr).forEach(function (k) { data.set(k, attr[k] || ''); });
      data.set('page_url', location.href.split('#')[0]);
      data.set('submitted_at', new Date().toISOString());

      var btn = $('button[type="submit"]', form);
      btn.disabled = true;
      btn.textContent = btn.dataset.sending;

      var eventId = 'lead_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
      data.set('event_id', eventId);

      function done() {
        track('generate_lead', { form_type: type, event_id: eventId, workspace_type: data.get('interest') || type });
        // tương thích GTM-5674XV25 của cobiwork.vn cũ: chuyển đổi Google Ads "Đặt lịch tham quan" / "Đăng ký Daily Pass"
        // đang kích hoạt bằng form_submit_success + form_name (book_tour | daily_pass)
        var legacyForm = { tour: 'book_tour', daypass: 'daily_pass' }[type];
        if (legacyForm) track('form_submit_success', { form_name: legacyForm, event_id: eventId });
        if (typeof window.fbq === 'function') window.fbq('track', 'Lead', { content_name: type }, { eventID: eventId });
        tt('SubmitForm', { content_name: type });
        store.set('cobi_last_lead', type, true);
        setTimeout(function () { location.href = C.thanks + '?type=' + encodeURIComponent(type); }, 300);
      }
      function fail() {
        btn.disabled = false;
        btn.textContent = btn.dataset.label;
        if (errBox) errBox.hidden = false;
        track('form_error', { form_type: type });
      }

      // quá 15 giây không có phản hồi thì báo lỗi để khách gọi / nhắn Zalo, không để nút treo "Đang gửi…"
      var ctrl = 'AbortController' in window ? new AbortController() : null;
      var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 15000) : null;
      var opts = function (o) { if (ctrl) o.signal = ctrl.signal; return o; };
      var settle = function (fn) { return function (x) { clearTimeout(timer); fn(x); }; };
      if (C.endpoint && /script\.google\.com/.test(C.endpoint)) {
        // Google Apps Script không trả CORS cho POST -> gửi no-cors (không đọc được response)
        fetch(C.endpoint, opts({ method: 'POST', mode: 'no-cors', body: new URLSearchParams(data) }))
          .then(settle(done))
          .catch(settle(fail));
      } else if (C.endpoint) {
        // COBI WORK Platform (/api/leads/submit): có CORS, đọc được kết quả -> chỉ báo thành công khi đã lưu
        fetch(C.endpoint, opts({ method: 'POST', body: new URLSearchParams(data) }))
          .then(settle(function (r) { if (r.ok) done(); else fail(); }))
          .catch(settle(fail));
      } else {
        // Chưa cấu hình endpoint: mở email soạn sẵn để không mất lead
        var lines = [];
        data.forEach(function (v, k) { if (v) lines.push(k + ': ' + v); });
        location.href = 'mailto:' + C.email + '?subject=' + encodeURIComponent('[Website] ' + type + ' – ' + (data.get('name') || '')) + '&body=' + encodeURIComponent(lines.join('\n'));
        console.warn('[Cobi Work] formEndpoint chưa được cấu hình trong site.config.mjs');
        btn.disabled = false;
        btn.textContent = btn.dataset.label;
      }
    });
  });

  // ------------------------------------------------------------ trang chủ: tab không gian làm việc (mẫu WAI-ARIA tabs)
  $$('[data-wtabs]').forEach(function (box) {
    var tabs = $$('[role="tab"]', box);
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on);
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        panel.hidden = !on;
        if (on) { panel.classList.remove('is-switched'); void panel.offsetWidth; panel.classList.add('is-switched'); }
      });
      if (focus) tab.focus();
    }
    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { select(tab); });
      tab.addEventListener('keydown', function (e) {
        var k = e.key, n = tabs.length, j = null;
        if (k === 'ArrowRight') j = (i + 1) % n;
        else if (k === 'ArrowLeft') j = (i - 1 + n) % n;
        else if (k === 'Home') j = 0;
        else if (k === 'End') j = n - 1;
        if (j !== null) { e.preventDefault(); select(tabs[j], true); }
      });
    });
  });

  // ------------------------------------------------------------ trang chủ: băng chuyền ảnh (cuộn ngang có nút)
  $$('[data-scar]').forEach(function (box) {
    var track = $('.scar__track', box);
    var step = function () { var it = $('.scar__item', track); return it ? it.getBoundingClientRect().width + 16 : 300; };
    var prev = $('[data-scar-prev]', box), next = $('[data-scar-next]', box);
    var sync = function () {
      prev.disabled = track.scrollLeft < 4;
      next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    };
    prev.addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: 'smooth' }); });
    next.addEventListener('click', function () { track.scrollBy({ left: step(), behavior: 'smooth' }); });
    track.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    sync();
  });

  // trang cảm ơn
  if (document.body.classList.contains('page-thanks')) {
    var leadType = params.get('type') || store.get('cobi_last_lead', true) || 'unknown';
    // hiện hướng dẫn "tiếp theo" đúng loại yêu cầu (không có thì giữ lời cảm ơn chung)
    var variant = /^[a-z]+$/.test(leadType) && $('[data-thanks="' + leadType + '"]');
    if (variant) {
      variant.hidden = false;
      $('[data-thanks-title]').textContent = variant.dataset.title;
      $('[data-thanks-sub]').textContent = variant.dataset.sub;
      document.title = variant.dataset.title + ' | Cobi Work';
    }
    track('thank_you_view', { form_type: leadType });
  }

  // ------------------------------------------------------------ cookie consent
  var banner = $('[data-cookie]');
  function loadTikTok() {
    if (!C.tiktok || window.ttq) return;
    !function (w, d, t) { w.TiktokAnalyticsObject = t; var ttq = w[t] = w[t] || []; ttq.methods = ['page', 'track', 'identify', 'instances', 'debug', 'on', 'off', 'once', 'ready', 'alias', 'group', 'enableCookie', 'disableCookie']; ttq.setAndDefer = function (t, e) { t[e] = function () { t.push([e].concat(Array.prototype.slice.call(arguments, 0))); }; }; for (var i = 0; i < ttq.methods.length; i++) ttq.setAndDefer(ttq, ttq.methods[i]); ttq.load = function (e) { var n = 'https://analytics.tiktok.com/i18n/pixel/events.js'; ttq._i = ttq._i || {}; ttq._i[e] = []; ttq._i[e]._u = n; var o = d.createElement('script'); o.async = !0; o.src = n + '?sdkid=' + e + '&lib=' + t; var a = d.getElementsByTagName('script')[0]; a.parentNode.insertBefore(o, a); }; ttq.load(C.tiktok); ttq.page(); }(window, document, 'ttq');
  }
  function applyConsent(state) {
    if (typeof window.gtag === 'function') {
      window.gtag('consent', 'update', { ad_storage: state, analytics_storage: state, ad_user_data: state, ad_personalization: state });
    }
    if (typeof window.fbq === 'function') window.fbq('consent', state === 'granted' ? 'grant' : 'revoke');
    if (state === 'granted') loadTikTok();
    track('consent_update', { consent_state: state });
  }
  var saved = store.get('cobi_consent');
  if (saved === 'granted' || (!saved && C.consentMode === 'notice')) loadTikTok();
  if (banner && !saved) {
    banner.hidden = false;
    $$('[data-consent]', banner).forEach(function (b) {
      b.addEventListener('click', function () {
        var state = b.getAttribute('data-consent');
        store.set('cobi_consent', state);
        applyConsent(state);
        banner.hidden = true;
      });
    });
  }
})();
