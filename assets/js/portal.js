/* Cobi Work — hero trang chủ "bước qua cánh cửa"
   Màn tải (wordmark + %), ảnh mặt tiền Cobi Tower mở ra từ giữa màn hình, chữ hiện dần từng từ.
   Khi cuộn: màn hình được ghim, máy quay tiến vào ô cửa kính, cửa sáng viền, tràn ánh sáng trắng
   và phủ kín màn hình -> màn "Mọi thứ đã sẵn sàng". Cuộn ngược thì đảo lại.
   Dùng GSAP + ScrollTrigger (tự lưu trong /assets/js/vendor). Tôn trọng prefers-reduced-motion. */
(function () {
  'use strict';
  var html = document.documentElement;
  var root = document.querySelector('[data-portal]');
  if (!root) return;
  if (!window.gsap || !window.ScrollTrigger) { html.classList.add('portal-off'); return; }
  window.__cobiPortal = true;
  html.classList.remove('portal-off');

  var gsap = window.gsap;
  var ScrollTrigger = window.ScrollTrigger;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var one = function (s, r) { return (r || document).querySelector(s); };
  var all = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // ---------------------------------------------------------------- hằng số
  // Ô cửa kính "COBI TOWER" trong ảnh mặt tiền (pixel ảnh 1448 × 1086)
  var IMAGE_W = 1448, IMAGE_H = 1086;
  var DOOR = [[887, 648], [1080, 648], [1080, 846], [887, 846]];
  var PLANE_W = 600, PLANE_H = 616; // mặt phẳng "cửa", cùng tỉ lệ ô cửa kính (193 × 198)
  // Chuyển động theo tiến độ cuộn p (0 → 1)
  var DOLLY = 0.18, DOLLY_END = 0.7, TURN_END = 0.45, TURN_HEIGHT = 1.06;
  var GROW_FROM = 0.5, GROW_TO = 0.82, COVER_OVERHANG = 1.2;
  var LIGHT_OFF = [0.15, 0.4], RIM_ON = [0.1, 0.4], FILL_ON = [0.35, 0.62];
  var SCROLL_SCREENS = 1.5, SCRUB = 0.6, HERO_RISE = 120, HERO_RISE_RANGE = [0.2, 0.8];
  var READY_FADE = [0.79, 0.81], HEADER_DARK_AT = 0.76, REVEAL_PLAY_AT = 0.8, REVEAL_REVERSE_BELOW = 0.74;
  var REDUCED_READY_FADE = [0.3, 0.6], REDUCED_FADE = 0.4;
  // Màn tải và mở đầu (giây)
  var COUNTER_SHARE = 0.9, COUNTER_FOLLOW = 0.4, LOAD_TIMEOUT = 8000;
  // Màn tải (wordmark + %) chỉ hiện ở lần vào trang chủ đầu tiên trong phiên; những lần sau mở thẳng ảnh.
  // Cuộn được mở khoá ngay khi tiêu đề bắt đầu hiện (không bắt người đến từ quảng cáo phải chờ hết phần mở đầu).
  var SEEN_KEY = 'cobi_portal_seen', seen = false;
  try { seen = sessionStorage.getItem(SEEN_KEY) === '1'; sessionStorage.setItem(SEEN_KEY, '1'); } catch (e) {}
  var AT = seen
    ? { counter: 0, counterOut: 0, grow: 0, wordmarkOut: 0, light: 0.35, badge: 0.3, header: 0.3, headline: 0.35, buttons: 0.55, lead: 0.65, unlock: 0.35 }
    : { counter: 0, counterOut: 0.35, grow: 0.4, wordmarkOut: 0.45, light: 0.75, badge: 0.8, header: 0.8, headline: 0.85, buttons: 1.05, lead: 1.2, unlock: 0.85 };
  var GROW_DURATION = seen ? 0.7 : 0.75, COUNTER_RUN = 0.35;
  var AT_READY = { card: 0, top: 0.15, bottom: 0.3, mark: 0.4, more: 0.55, text: 0.65, cta: 0.75, scroll: 0.9 };
  var FLOAT = { y: 0.75, rotation: 0.75, duration: 3.2 }, TILT = { y: 8, x: 6, duration: 0.8 };

  // ---------------------------------------------------------------- hình học
  var seg = function (t, a, b) { return Math.min(1, Math.max(0, (t - a) / (b - a))); };
  var inOut = function (t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
  var lerpQuad = function (a, b, t) { return a.map(function (p, i) { return { x: p.x + (b[i].x - p.x) * t, y: p.y + (b[i].y - p.y) * t }; }); };
  var scaleQuad = function (q, c, s) { return q.map(function (p) { return { x: c.x + (p.x - c.x) * s, y: c.y + (p.y - c.y) * s }; }); };
  var rectQuad = function (cx, cy, w, h) { return [{ x: cx - w / 2, y: cy - h / 2 }, { x: cx + w / 2, y: cy - h / 2 }, { x: cx + w / 2, y: cy + h / 2 }, { x: cx - w / 2, y: cy + h / 2 }]; };
  // matrix3d đưa hình chữ nhật (0,0,w,h) lên 4 góc bất kỳ (transform-origin: 0 0)
  function quadToMatrix3d(w, h, q) {
    var p0 = q[0], p1 = q[1], p2 = q[2], p3 = q[3];
    var dx1 = p1.x - p2.x, dy1 = p1.y - p2.y, dx2 = p3.x - p2.x, dy2 = p3.y - p2.y;
    var sx = p0.x - p1.x + p2.x - p3.x, sy = p0.y - p1.y + p2.y - p3.y;
    var det = dx1 * dy2 - dx2 * dy1;
    var g = (sx * dy2 - dx2 * sy) / det, k = (dx1 * sy - sx * dy1) / det;
    var a = p1.x - p0.x + g * p1.x, b = p3.x - p0.x + k * p3.x;
    var d = p1.y - p0.y + g * p1.y, e = p3.y - p0.y + k * p3.y;
    var m = [a / w, d / w, 0, g / w, b / h, e / h, 0, k / h, 0, 0, 1, 0, p0.x, p0.y, 0, 1];
    return 'matrix3d(' + m.map(function (v) { return +v.toFixed(8); }).join(',') + ')';
  }

  // ---------------------------------------------------------------- phần tử
  var header = one('.site-header');
  var el = {
    counter: one('[data-pi="counter"]', root), preMark: one('[data-pi="pre-mark"]', root),
    media: one('[data-pl="media"]', root), over: one('[data-pl="over"]', root), photo: one('[data-pl="photo"]', root),
    light: one('[data-pl="light"]', root), portal: one('[data-pl="portal"]', root), rim: one('[data-pl="rim"]', root), fill: one('[data-pl="fill"]', root),
    copy: one('[data-pl="copy"]', root), badge: one('[data-pi="badge"]', root), headline: one('[data-pi="headline"]', root),
    words: all('[data-pi="headline"] [data-word]', root), buttons: one('[data-pi="buttons"]', root), lead: one('[data-pi="lead"]', root),
    ready: one('[data-pl="ready"]', root), card: one('[data-pr="card"]', root), float: one('[data-pr="float"]', root), cardImg: one('[data-pr="img"]', root),
    mark: one('[data-pr="mark"]', root), top: one('[data-pr="top"]', root), bottom: one('[data-pr="bottom"]', root),
    topWords: all('[data-pr="top"] [data-word]', root), bottomWords: all('[data-pr="bottom"] [data-word]', root),
    more: one('[data-pr="more"]', root), text: one('[data-pr="text"]', root), cta: one('[data-pr="cta"]', root), scroll: one('[data-pr="scroll"]', root),
  };
  var photoImg = one('img[data-portal-src]', el.photo);

  // state chung: GSAP / ScrollTrigger ghi, vòng rAF đọc
  var state = { scale: 0, face: 0, flash: 0, p: 0 };

  // ---------------------------------------------------------------- vòng vẽ (mỗi khung hình khi có thay đổi)
  var dirty = true, last = '';
  if ('ResizeObserver' in window) {
    var ro = new ResizeObserver(function () { dirty = true; });
    ro.observe(el.media); ro.observe(el.photo);
  } else {
    window.addEventListener('resize', function () { dirty = true; });
  }
  function frame() {
    requestAnimationFrame(frame);
    var key = state.scale + '|' + state.face + '|' + state.flash + '|' + state.p;
    if (!dirty && key === last) return;
    dirty = false; last = key;
    var p = state.p;
    var W = el.media.offsetWidth, H = el.media.offsetHeight;
    var bx = el.photo.offsetLeft, by = el.photo.offsetTop, bw = el.photo.offsetWidth, bh = el.photo.offsetHeight;

    el.media.style.transform = el.over.style.transform = 'scale(' + state.scale + ')';

    var base = DOOR.map(function (c) { return { x: bx + (c[0] / IMAGE_W) * bw, y: by + (c[1] / IMAGE_H) * bh }; });
    var c = { x: (base[0].x + base[1].x + base[2].x + base[3].x) / 4, y: (base[0].y + base[1].y + base[2].y + base[3].y) / 4 };
    // máy quay tiến vào cửa
    var d = 1 + DOLLY * inOut(seg(p, 0, DOLLY_END));
    el.photo.style.transformOrigin = (c.x - bx) + 'px ' + (c.y - by) + 'px';
    el.photo.style.transform = 'scale(' + d + ')';
    var inPhoto = scaleQuad(base, c, d);
    // cửa đứng thẳng, hướng về người xem
    var h = ((inPhoto[3].y - inPhoto[0].y + inPhoto[2].y - inPhoto[1].y) / 2) * TURN_HEIGHT;
    var turned = lerpQuad(inPhoto, rectQuad(c.x, c.y, (h * PLANE_W) / PLANE_H, h), inOut(seg(p, 0, TURN_END)));
    // ánh sáng lan ra, phủ quá mép màn hình
    var coverH = Math.max(H, (W * PLANE_H) / PLANE_W) * COVER_OVERHANG;
    var quad = lerpQuad(turned, rectQuad(W / 2, H / 2, (coverH * PLANE_W) / PLANE_H, coverH), Math.pow(seg(p, GROW_FROM, GROW_TO), 3));
    el.light.style.transform = el.portal.style.transform = quadToMatrix3d(PLANE_W, PLANE_H, quad);

    el.light.style.opacity = state.face * (1 - seg(p, LIGHT_OFF[0], LIGHT_OFF[1]));
    el.rim.style.opacity = Math.max(state.flash, seg(p, RIM_ON[0], RIM_ON[1]));
    el.fill.style.opacity = seg(p, FILL_ON[0], FILL_ON[1]);
  }
  requestAnimationFrame(frame);

  // ---------------------------------------------------------------- tải ảnh (đếm byte) + font
  function loadImage(url, entry, report) {
    return fetch(url).then(function (res) {
      if (!res.ok || !res.body) throw new Error('HTTP ' + res.status);
      var len = Number(res.headers.get('Content-Length'));
      entry.total = len > 0 ? len : null;
      var reader = res.body.getReader(), chunks = [];
      var pump = function () {
        return reader.read().then(function (r) {
          if (r.done) return;
          chunks.push(r.value); entry.loaded += r.value.byteLength; report();
          return pump();
        });
      };
      return pump().then(function () {
        var blobUrl = URL.createObjectURL(new Blob(chunks, { type: res.headers.get('Content-Type') || 'image/webp' }));
        var probe = new Image(); probe.src = blobUrl;
        return probe.decode().then(function () { return blobUrl; });
      });
    }).catch(function (err) {
      console.error('[Cobi Work] không tải được ảnh:', url, err);
      return url; // vẫn chạy mở đầu; ảnh tự tải theo đường dẫn gốc
    }).then(function (src) {
      entry.done = true; if (entry.total === null) entry.total = entry.loaded || 1; entry.loaded = entry.total; report();
      return src;
    });
  }

  var small = window.innerWidth < 1024;
  var targets = [photoImg, el.cardImg];
  var urls = targets.map(function (im) { return (small && im.dataset.portalSrcSm) || im.dataset.portalSrc; });
  var counter = { v: 0 }, shown = 0;
  var renderCounter = function () { el.counter.textContent = String(Math.round(counter.v)).padStart(2, '0') + '%'; };
  var follow = gsap.quickTo(counter, 'v', { duration: COUNTER_FOLLOW, ease: 'power1.out', onUpdate: renderCounter });
  var entries = urls.map(function () { return { loaded: 0, total: null, done: false }; });
  var report = function () {
    var sized = entries.every(function (e) { return e.total !== null; });
    var pr = sized
      ? entries.reduce(function (a, e) { return a + Math.min(e.loaded, e.total); }, 0) / Math.max(1, entries.reduce(function (a, e) { return a + e.total; }, 0))
      : entries.filter(function (e) { return e.done; }).length / entries.length;
    var t = pr * 100 * COUNTER_SHARE;
    if (t > shown) { shown = t; if (!reduce && !seen) follow(t); }
  };

  history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);
  html.setAttribute('data-locked', '');
  // Header trong suốt chỉ khi còn ở hero; đã cuộn qua hero thì luôn về nền trắng,
  // kể cả khi người xem xuống cuối trang trước lúc hiệu ứng khởi động xong.
  var over = true, past = false, pinWrap = root.closest('.portal-pin') || root;
  var applyHeader = function () { if (header) header.classList.toggle('site-header--over', over && !past); };
  var checkPast = function () {
    var next = pinWrap.getBoundingClientRect().bottom < 80;
    if (next !== past) { past = next; applyHeader(); }
  };
  window.addEventListener('scroll', checkPast, { passive: true });
  applyHeader();

  // Chờ font tối đa FONT_WAIT ms; font đến muộn hơn vẫn tự thay vào (display=swap), không giữ chân người xem
  var FONT_WAIT = 500;
  var fonts = Promise.race([
    Promise.all(['400', '500'].map(function (w) { return document.fonts.load(w + ' 1em "Noto Serif Display"'); })).catch(function () {}),
    new Promise(function (r) { setTimeout(r, FONT_WAIT); }),
  ]);
  var loading = Promise.all([Promise.all(urls.map(function (u, i) { return loadImage(u, entries[i], report); })), fonts]);
  var timeout = new Promise(function (r) { setTimeout(function () { r(null); }, LOAD_TIMEOUT); });

  Promise.race([loading, timeout]).then(function (res) {
    var srcs = res ? res[0] : urls;
    targets.forEach(function (im, i) { im.src = srcs[i]; });
    start();
  }).catch(function (err) {
    console.error('[Cobi Work] portal:', err);
    html.classList.add('portal-off');
    html.removeAttribute('data-locked');
  });

  // ---------------------------------------------------------------- t = 0
  var wordFrom = { opacity: 0, filter: 'blur(12px)', yPercent: 25 };
  var wordTo = { opacity: 1, filter: 'blur(0px)', yPercent: 0, duration: 0.7, ease: 'power2.out', stagger: 0.09, clearProps: 'filter,transform' };
  var blurFrom = function (px) { return { opacity: 0, filter: 'blur(' + px + 'px)' }; };
  var blurTo = { opacity: 1, filter: 'blur(0px)', duration: 0.6, ease: 'power2.out', clearProps: 'filter' };

  function start() {
    gsap.killTweensOf(counter);
    var unlock = function () { html.removeAttribute('data-locked'); ScrollTrigger.refresh(); };

    var intro = gsap.timeline();
    if (!reduce) {
      if (seen) {
        gsap.set([el.counter, el.preMark], { opacity: 0 });
      } else {
        intro
          .to(counter, { v: 100, duration: COUNTER_RUN, ease: 'power1.out', onUpdate: renderCounter }, AT.counter)
          .to(el.counter, { opacity: 0, duration: 0.15, ease: 'power1.in' }, AT.counterOut)
          .to(el.preMark, { opacity: 0, duration: 0.4, ease: 'power1.out' }, AT.wordmarkOut);
      }
      intro
        .to(state, { scale: 1, duration: GROW_DURATION, ease: 'power2.out' }, AT.grow)
        .to(state, { keyframes: { face: [0, 0.8, 0.15, 1, 0.55, 1] }, duration: 0.45, ease: 'none' }, AT.light)
        .to(state, { keyframes: { flash: [0, 1, 0] }, duration: 0.7, ease: 'power1.out' }, AT.light)
        .fromTo(el.badge, blurFrom(10), blurTo, AT.badge)
        .fromTo(header, blurFrom(8), blurTo, AT.header)
        .set(el.headline, { opacity: 1 }, AT.headline)
        .fromTo(el.words, wordFrom, wordTo, AT.headline)
        .fromTo(el.buttons, blurFrom(10), blurTo, AT.buttons)
        .fromTo(el.lead, blurFrom(10), blurTo, AT.lead)
        .call(unlock, [], AT.unlock);
    } else {
      gsap.set([el.media, el.over], { opacity: 0 });
      state.scale = 1; state.face = 1;
      intro.to([el.media, el.over, header, el.badge, el.headline, el.buttons, el.lead], { opacity: 1, duration: REDUCED_FADE, ease: 'power1.out' }, 0)
        .call(unlock, [], REDUCED_FADE);
    }

    // màn "Mọi thứ đã sẵn sàng": dừng sẵn, cuộn tới thì chạy, cuộn lui thì đảo nhanh gấp đôi
    var reveal = gsap.timeline({ paused: true });
    if (!reduce) {
      reveal
        .fromTo(el.card, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'power1.out' }, AT_READY.card)
        .fromTo(el.float, { rotationY: -70, rotation: 18, scale: 0.75, filter: 'blur(16px) brightness(1.6)' },
          { rotationY: 0, rotation: 0, scale: 1, filter: 'blur(0px) brightness(1)', duration: 1.4, ease: 'power3.out', clearProps: 'filter' }, AT_READY.card)
        .set(el.top, { opacity: 1 }, AT_READY.top).fromTo(el.topWords, wordFrom, wordTo, AT_READY.top)
        .set(el.bottom, { opacity: 1 }, AT_READY.bottom).fromTo(el.bottomWords, wordFrom, wordTo, AT_READY.bottom)
        .fromTo(el.mark, { opacity: 0 }, { opacity: 1, duration: 1, ease: 'power1.out' }, AT_READY.mark)
        .fromTo(el.more, blurFrom(10), blurTo, AT_READY.more)
        .fromTo(el.text, blurFrom(10), blurTo, AT_READY.text)
        .fromTo(el.cta, blurFrom(10), blurTo, AT_READY.cta)
        .fromTo(el.scroll, blurFrom(10), blurTo, AT_READY.scroll);

      // ảnh lounge trôi nhẹ liên tục và nghiêng theo con trỏ (trên <img>, không đụng lớp xoay vào)
      gsap.fromTo(el.cardImg, { yPercent: FLOAT.y, rotation: -FLOAT.rotation },
        { yPercent: -FLOAT.y, rotation: FLOAT.rotation, duration: FLOAT.duration, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      gsap.set(el.cardImg, { transformPerspective: 1200 });
      if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        var tiltY = gsap.quickTo(el.cardImg, 'rotationY', { duration: TILT.duration, ease: 'power2.out' });
        var tiltX = gsap.quickTo(el.cardImg, 'rotationX', { duration: TILT.duration, ease: 'power2.out' });
        window.addEventListener('pointermove', function (e) {
          tiltY((e.clientX / window.innerWidth - 0.5) * 2 * TILT.y);
          tiltX(-(e.clientY / window.innerHeight - 0.5) * 2 * TILT.x);
        }, { passive: true });
      }
    } else {
      reveal.to([el.card, el.mark, el.top, el.bottom, el.more, el.text, el.cta, el.scroll], { opacity: 1, duration: REDUCED_FADE, ease: 'power1.out' });
    }

    // ghim màn hình và chạy chuyển cảnh theo cuộn
    var revealed = false;
    var setOver = function (next) { if (next !== over) { over = next; applyHeader(); } };
    ScrollTrigger.addEventListener('refresh', checkPast);
    var showReady = function (o) {
      el.ready.style.opacity = o;
      el.ready.style.visibility = o > 0 ? 'visible' : 'hidden';
      // chữ hero bị màn hai che thì không nhận focus / không đọc cho trình đọc màn hình (WCAG 2.4.11)
      el.copy.inert = o > 0.5;
    };
    var proxy = { p: 0 };
    gsap.to(proxy, {
      p: 1, ease: 'none',
      scrollTrigger: {
        trigger: root, start: 'top top', end: function () { return '+=' + window.innerHeight * SCROLL_SCREENS; },
        pin: true, scrub: reduce ? true : SCRUB, invalidateOnRefresh: true,
      },
      onUpdate: function () {
        var p = proxy.p;
        if (!reduce) {
          state.p = p;
          el.copy.style.transform = 'translateY(calc(' + (-(small ? HERO_RISE / 2 : HERO_RISE) * seg(p, HERO_RISE_RANGE[0], HERO_RISE_RANGE[1])) + ' * var(--pu)))';
          showReady(seg(p, READY_FADE[0], READY_FADE[1]));
          setOver(p < HEADER_DARK_AT);
          if (p >= REVEAL_PLAY_AT && !revealed) { revealed = true; reveal.timeScale(1).play(); }
          else if (p < REVEAL_REVERSE_BELOW && revealed) { revealed = false; reveal.timeScale(2).reverse(); }
        } else {
          var o = seg(p, REDUCED_READY_FADE[0], REDUCED_READY_FADE[1]);
          showReady(o);
          setOver(o < 1);
          if (o >= 1 && !revealed) { revealed = true; reveal.timeScale(1).play(); }
          else if (p < REDUCED_READY_FADE[0] && revealed) { revealed = false; reveal.timeScale(1).reverse(); }
        }
      },
    });
  }
})();
