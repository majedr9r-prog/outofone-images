/* ooo-zoom v1 (29 Dec 2026) */
window.OOO_ZOOM_ASSETS={frames:{F1:'https://cdn.jsdelivr.net/gh/majedr9r-prog/outofone-images@541c5d4fa48530442bd65ddab318359639f2733e/zoom/frames/F1.webp',F2:'https://cdn.jsdelivr.net/gh/majedr9r-prog/outofone-images@541c5d4fa48530442bd65ddab318359639f2733e/zoom/frames/F2.webp',F3:'https://cdn.jsdelivr.net/gh/majedr9r-prog/outofone-images@541c5d4fa48530442bd65ddab318359639f2733e/zoom/frames/F3.webp',F4:'https://cdn.jsdelivr.net/gh/majedr9r-prog/outofone-images@541c5d4fa48530442bd65ddab318359639f2733e/zoom/frames/F4.webp',F5:'https://cdn.jsdelivr.net/gh/majedr9r-prog/outofone-images@541c5d4fa48530442bd65ddab318359639f2733e/zoom/frames/F5.webp',F6:'https://cdn.jsdelivr.net/gh/majedr9r-prog/outofone-images@541c5d4fa48530442bd65ddab318359639f2733e/zoom/frames/F6.webp'},photos:{}};
/* ooo-zoom v1 (29 Dec 2026): tap the framed work to see it full screen and zoom into the photo, the frame and the mat.
   - Drawn live in real centimetres from the shopper's own choices (size, frame, mat), so proportions are true.
   - Nothing is ever drawn on the photo: no shadow, no colour change.
   - Frame and mat can be compared inside the viewer; the chips press the page's own options, so price and cart follow.
   - The configurator is not edited. Remove this block to undo. */
(function () {
  if (window.__oooZoom) return; window.__oooZoom = 1;
  var A = window.OOO_ZOOM_ASSETS || {}, R = window.OOO_ROOM_ASSETS || {};
  var FACE = { F1: 2, F2: 2, F6: 2, F3: 2, F4: 4.3, F5: 4.3 }, MAT = 5, TEX = 65;      // TEX: texture pixels per cm
  var MATC = { HW6401: [208, 201, 173], HW6501: [98, 38, 40], HW6302: [77, 86, 81], HW6102: [112, 112, 112], HW6100: [37, 37, 37], WHITE: [242, 242, 242] };
  function q(s, r) { return (r || document).querySelector(s); }
  function qa(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  var touch = !(window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches);
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var cache = {};
  function load(u) {
    return cache[u] || (cache[u] = new Promise(function (ok, no) {
      var i = new Image(); i.decoding = 'async'; i.onload = function () { ok(i); }; i.onerror = function () { delete cache[u]; no(new Error('load')); }; i.src = u;
    }));
  }
  function choice() {
    var im = q('.ooo-cfg__img'), m = /\/(\d{3})_(F\d)_([A-Z0-9]+)_/.exec((im && im.getAttribute('src')) || ''); if (!m) return null;
    var s = q('.ooo-cfg input[name="ooo-size"]:checked'), z = /(\d+)x(\d+)/.exec(s ? s.value : '40x60');
    return { no: m[1], frame: m[2], mat: m[3], s: +z[1], l: +z[2] };
  }
  function photoUrls(no) {
    var og = q('meta[property="og:image"]'), out = [];
    if (R.photos && R.photos[no]) out.push(R.photos[no]); else if (og && og.content) out.push(og.content);
    if (A.photos && A.photos[no]) out.push(A.photos[no]);
    return out;                                                     // quick one first, sharp one replaces it
  }
  function text(group, id) { var l = q('.ooo-cfg label[for="ooo-' + group + '-' + id + '"]'); if (!l) return ''; var c = l.cloneNode(true); qa('.ooo-d,.ooo-sw', c).forEach(function (x) { x.remove(); }); return c.textContent.trim(); }

  /* ---------- the viewer ---------- */
  var V = null;
  function open(target) {
    if (V) { if (V.box.isConnected) return; V.close(); }
    var c0 = choice(); if (!c0) return;
    var box = el('div', 'ooo-z'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'تكبير اللوحة');
    box.innerHTML = '<canvas class="ooo-z__cv" tabindex="0" role="img"></canvas>' +
      '<div class="ooo-z__top"><p class="ooo-z__t" aria-live="polite"></p><button type="button" class="ooo-z__x" aria-label="إغلاق"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button></div>' +
      '<div class="ooo-z__pm"><button type="button" data-pm="1" aria-label="تكبير">+</button><button type="button" data-pm="-1" aria-label="تصغير">−</button></div>' +
      '<div class="ooo-z__bot"><div class="ooo-z__sw" role="group"></div><div class="ooo-z__go" role="group" aria-label="وش تبي تشوف">' +
      '<button type="button" data-go="all">اللوحة كاملة</button><button type="button" data-go="photo">الصورة</button><button type="button" data-go="frame">البرواز</button><button type="button" data-go="mat">المات</button></div>' +
      '<p class="ooo-z__h"></p></div>';
    document.body.appendChild(box);
    var cv = q('canvas', box), ctx = cv.getContext('2d'), last = document.activeElement, html = document.documentElement, ov = html.style.overflow;
    html.style.overflow = 'hidden';
    var st = { c: c0, photo: null, tex: null, s: 1, x: 0, y: 0, W: 0, H: 0, go: target || 'all', raf: 0, anim: 0 };
    V = { box: box, close: close, target: target };

    function geo() {
      var p = st.photo, land = !p || p.width > p.height, c = st.c, f = FACE[c.frame] || 2, m = c.mat === 'N' ? 0 : MAT;
      var pw = land ? c.l : c.s, ph = land ? c.s : c.l; return { pw: pw, ph: ph, f: f, m: m, w: pw + 2 * (f + m), h: ph + 2 * (f + m) };
    }
    function pads() { var t = q('.ooo-z__top', box).offsetHeight, b = q('.ooo-z__bot', box).offsetHeight; return { t: t, b: b }; }
    function lim() {
      var g = geo(), p = pads(), d = Math.min(window.devicePixelRatio || 1, 3);
      var min = Math.min((st.W - 36) / g.w, (st.H - p.t - p.b - 28) / g.h);
      return { min: min, max: Math.max(min * 2.2, Math.min(60, 92 / d)) };                 // as deep as the pictures stay clean
    }
    function clamp() {
      var g = geo(), L = lim(), p = pads(); st.s = Math.max(L.min, Math.min(L.max, st.s));
      var midY = (p.t + (st.H - p.b)) / 2, vw = st.W / st.s, ox = Math.max(0, (g.w - vw) / 2 + 1.5);
      var vh = (st.H - p.t - p.b) / st.s, oy = Math.max(0, (g.h - vh) / 2 + 1.5);
      st.x = Math.max(-ox, Math.min(ox, st.x)); st.y = Math.max(-oy, Math.min(oy, st.y)); st.midY = midY;
    }
    function X(v) { return st.W / 2 + (v - st.x) * st.s; }
    function Y(v) { return st.midY + (v - st.y) * st.s; }

    /* drawing, in cm around the work's centre */
    var grain = null;
    function matFill(rgb) {                                              // paper: the mat's own colour with a very faint fibre
      if (!grain) {
        grain = document.createElement('canvas'); grain.width = grain.height = 160; var gx = grain.getContext('2d'), d = gx.createImageData(160, 160), r = 7;
        for (var i = 0; i < d.data.length; i += 4) { r = (r * 16807) % 2147483647; var n = r % 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = n; d.data[i + 3] = 9; }
        gx.putImageData(d, 0, 0);
      }
      return 'rgb(' + rgb.join(',') + ')';
    }
    function mix(rgb, to, a) { return 'rgb(' + rgb.map(function (v) { return Math.round(v + (to - v) * a); }).join(',') + ')'; }
    function side(len, face, ox, oy, ang, seed) {                        // one moulding side; local x runs along it, y from the inner edge out
      var t = st.tex, tl = t.width / TEX, k = st.s;
      ctx.save(); ctx.translate(X(ox), Y(oy)); ctx.rotate(ang);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(len * k, 0); ctx.lineTo((len + face) * k, face * k); ctx.lineTo(-face * k, face * k); ctx.closePath(); ctx.clip();
      for (var a = -face - (seed % 5), i = seed; a < len + face; a += tl, i++) {
        ctx.save(); ctx.translate(a * k, 0);
        if (i % 2) { ctx.translate(tl * k, 0); ctx.scale(-1, 1); }       // mirrored next to itself, so the grain never jumps
        ctx.drawImage(t, 0, 0, t.width, t.height, -.4, 0, tl * k + .8, face * k); ctx.restore();
      }
      // the moulding's own form: a thin lit lip inside, a soft fall at the outer edge
      var g = ctx.createLinearGradient(0, 0, 0, face * k);
      g.addColorStop(0, 'rgba(0,0,0,.30)'); g.addColorStop(.022, 'rgba(255,255,255,.16)'); g.addColorStop(.07, 'rgba(255,255,255,0)');
      g.addColorStop(.9, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.20)');
      ctx.fillStyle = g; ctx.fillRect(-face * k, 0, (len + 2 * face) * k, face * k);
      ctx.fillStyle = ang === 0 ? 'rgba(0,0,0,.05)' : ang === Math.PI ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,0)'; ctx.fillRect(-face * k, 0, (len + 2 * face) * k, face * k);
      ctx.restore();
    }
    function draw() {
      st.raf = 0; if (!st.photo) return;
      if (st.W !== box.clientWidth || st.H !== box.clientHeight) { var was = st.s <= lim().min * 1.01; size(); if (was) { st.s = lim().min; st.x = st.y = 0; } }   // e.g. the page's scrollbar just went away
      clamp(); var d = Math.min(window.devicePixelRatio || 1, 3), g = geo(), k = st.s;
      ctx.setTransform(d, 0, 0, d, 0, 0); ctx.imageSmoothingQuality = 'high';
      ctx.fillStyle = '#EFE4D3'; ctx.fillRect(0, 0, st.W, st.H);
      var l = X(-g.w / 2), t = Y(-g.h / 2), w = g.w * k, h = g.h * k;
      ctx.save(); ctx.shadowColor = 'rgba(42,15,30,.38)'; ctx.shadowBlur = 2.6 * k * d; ctx.shadowOffsetY = 1.1 * k * d; ctx.fillStyle = '#000'; ctx.fillRect(l + 1, t + 1, w - 2, h - 2); ctx.restore();
      var iw = g.pw + 2 * g.m, ih = g.ph + 2 * g.m, px = -g.pw / 2, py = -g.ph / 2;
      if (g.m) {
        var rgb = MATC[st.c.mat] || MATC.WHITE, dark = rgb[0] + rgb[1] + rgb[2] < 330, e = .14;
        ctx.fillStyle = matFill(rgb); ctx.fillRect(X(-iw / 2), Y(-ih / 2), iw * k, ih * k);
        if (k > 6) { ctx.save(); ctx.globalAlpha = Math.min(1, (k - 6) / 8); ctx.translate(X(-iw / 2), Y(-ih / 2)); var z = k / 34; ctx.scale(z, z); ctx.fillStyle = ctx.createPattern(grain, 'repeat'); ctx.fillRect(0, 0, iw * k / z, ih * k / z); ctx.restore(); }
        // the frame stands above the mat: soft shade on the mat only
        [[0, 'v', .20], [1, 'h', .14]].forEach(function (a) {
          var q0 = a[1] === 'v' ? ctx.createLinearGradient(0, Y(-ih / 2), 0, Y(-ih / 2 + .7)) : ctx.createLinearGradient(X(iw / 2), 0, X(iw / 2 - .55), 0);
          q0.addColorStop(0, 'rgba(0,0,0,' + a[2] + ')'); q0.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = q0;
          if (a[1] === 'v') ctx.fillRect(X(-iw / 2), Y(-ih / 2), iw * k, .7 * k); else ctx.fillRect(X(iw / 2 - .55), Y(-ih / 2), .55 * k, ih * k);
        });
        // the cut edge of the window: the mat's own colour, turned to and away from the light (outside the photo)
        var o = [X(px - e), Y(py - e), X(-px + e), Y(-py + e)], n = [X(px), Y(py), X(-px), Y(-py)];
        [[o[0], o[1], o[2], o[1], n[2], n[1], n[0], n[1], mix(rgb, 0, dark ? .30 : .20)], [o[2], o[1], o[2], o[3], n[2], n[3], n[2], n[1], mix(rgb, 0, dark ? .18 : .11)],
          [o[0], o[3], o[2], o[3], n[2], n[3], n[0], n[3], mix(rgb, 255, dark ? .15 : .34)], [o[0], o[1], o[0], o[3], n[0], n[3], n[0], n[1], mix(rgb, 255, dark ? .09 : .18)]]
          .forEach(function (p) { ctx.fillStyle = p[8]; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[2], p[3]); ctx.lineTo(p[4], p[5]); ctx.lineTo(p[6], p[7]); ctx.closePath(); ctx.fill(); });
      }
      // the photo: centred crop to the print's own proportion, exactly as it is
      var P = st.photo, ir = P.width / P.height, pr = g.pw / g.ph, sx = 0, sy = 0, sw = P.width, sh = P.height;
      if (ir > pr) { sw = P.height * pr; sx = (P.width - sw) / 2; } else { sh = P.width / pr; sy = (P.height - sh) / 2; }
      ctx.drawImage(P, sx, sy, sw, sh, X(px), Y(py), g.pw * k, g.ph * k);
      if (st.tex) {
        side(iw, g.f, -iw / 2, ih / 2, 0, 2); side(iw, g.f, iw / 2, -ih / 2, Math.PI, 5);
        side(ih, g.f, -iw / 2, -ih / 2, Math.PI / 2, 7); side(ih, g.f, iw / 2, ih / 2, -Math.PI / 2, 4);
        ctx.strokeStyle = 'rgba(0,0,0,.30)'; ctx.lineWidth = Math.max(.5, .03 * k);           // mitre joints
        [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (a) { ctx.beginPath(); ctx.moveTo(X(a[0] * iw / 2), Y(a[1] * ih / 2)); ctx.lineTo(X(a[0] * g.w / 2), Y(a[1] * g.h / 2)); ctx.stroke(); });
      }
      box.classList.toggle('is-in', st.s > lim().min * 1.02);
      var L = lim(); q('[data-pm="1"]', box).disabled = st.s >= L.max * .999; q('[data-pm="-1"]', box).disabled = st.s <= L.min * 1.001;
    }
    function need() { if (!st.raf) st.raf = requestAnimationFrame(draw); }
    function size() { var d = Math.min(window.devicePixelRatio || 1, 3); st.W = box.clientWidth; st.H = box.clientHeight; cv.width = Math.round(st.W * d); cv.height = Math.round(st.H * d); }
    function fly(s, x, y) {
      cancelAnimationFrame(st.anim); var keep = { s: st.s, x: st.x, y: st.y }; st.s = s; st.x = x; st.y = y; clamp(); var to = { s: st.s, x: st.x, y: st.y };
      if (still) { need(); return; }
      var t0 = 0, D = 520; st.s = keep.s; st.x = keep.x; st.y = keep.y;
      (function step(t) {
        if (!V) return; if (!t0 && t) t0 = t; var p = t ? Math.min(1, (t - t0) / D) : 0, e = 1 - Math.pow(1 - p, 3);
        st.s = keep.s * Math.pow(to.s / keep.s, e); st.x = keep.x + (to.x - keep.x) * e; st.y = keep.y + (to.y - keep.y) * e; draw(); if (p < 1) st.anim = requestAnimationFrame(step);
      })(0);
    }
    function go(k) {
      st.go = k; var g = geo(), L = lim(); if (k === 'mat' && !g.m && !st.sw) { st.sw = 1; }
      if (k === 'all') fly(L.min, 0, 0);
      if (k === 'photo') fly(Math.min(L.max * .62, Math.max(L.min * 2.4, st.W / (g.pw * .55))), 0, 0);
      if (k === 'frame' || k === 'mat') {                                  // the bottom right corner, with a little of the photo in view
        swatches(); var p = pads(), h = st.H - p.t - p.b, see = k === 'mat' && g.m ? g.f + g.m + 4.4 : g.f + 5.6;
        var s = Math.min(L.max, h / see, st.W / see); fly(s, g.w / 2 - st.W / s / 2 + 1.1, g.h / 2 - h / s / 2 + 1.1); 
      }
      qa('[data-go]', box).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-go') === k); });
      if (k !== 'frame' && k !== 'mat') swatches();
      hint(k);
    }
    function hint(k) { q('.ooo-z__h', box).textContent = k === 'all' ? (touch ? 'قرّب بإصبعين، أو اضغط مرتين على أي مكان.' : 'قرّب بعجلة الماوس، أو اضغط مرتين على أي مكان.') : k === 'photo' ? 'حرّك الصورة وشوف تفاصيلها.' : 'المعاينة بالنِّسب الحقيقية، وألوان البرواز والمات تقريبية.'; }
    function swatches() {
      var h = q('.ooo-z__sw', box), grp = st.go === 'frame' ? 'frame' : st.go === 'mat' ? 'mat' : ''; h.innerHTML = ''; h.hidden = !grp; if (!grp) { need(); return; }
      h.setAttribute('aria-label', grp === 'frame' ? 'جرّب برواز ثاني' : 'جرّب مات ثاني');
      qa('.ooo-cfg input[name="ooo-' + grp + '"]').forEach(function (r) {
        if (r.disabled) return; var name = text(grp, r.value), sw = q('.ooo-cfg label[for="' + r.id + '"] .ooo-sw');
        var b = el('button', 'ooo-z__s'); b.type = 'button'; b.setAttribute('aria-pressed', r.checked); b.setAttribute('aria-label', name); b.title = name;
        var i = el('span'); if (sw) i.style.background = sw.style.background; else i.className = 'none'; if (/^F[45]$/.test(r.value)) i.className = 'wide'; b.appendChild(i);
        b.addEventListener('click', function () { if (!r.checked) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); } });
        h.appendChild(b);
      });
      need();
    }
    function title() {
      var c = st.c, p = q('.ooo-cfg__price'), s = q('.ooo-cfg input[name="ooo-size"]:checked');
      var a = [text('frame', c.frame), c.mat === 'N' ? 'بدون مات' : 'مات ' + text('mat', c.mat), s ? text('size', s.value) : ''].filter(Boolean).join(' · ');
      q('.ooo-z__t', box).innerHTML = '<b></b><span></span>'; q('.ooo-z__t b', box).textContent = p ? p.textContent : ''; q('.ooo-z__t span', box).textContent = a; cv.setAttribute('aria-label', 'اللوحة: ' + a);
    }
    var seq = 0;
    function sync(first) {
      var c = choice(); if (!c) return; st.c = c; var my = ++seq, urls = photoUrls(c.no); title();
      var fu = (A.frames && A.frames[c.frame]) || (R.frames && R.frames[c.frame]);
      load(fu).then(function (t) { if (my === seq) { st.tex = t; need(); } }).catch(function () {});
      function show(im) { if (!V || (st.photo && st.photo.width >= im.width)) return; var f = !st.photo; st.photo = im; if (f) { size(); var L = lim(); st.s = L.min; st.x = st.y = 0; box.classList.add('is-ready'); draw(); if (st.go !== 'all') go(st.go); else go('all'); } else need(); }
      if (first) urls.forEach(function (u) { load(u).then(show).catch(function () {}); }); else { go(st.go); }
    }
    function onChange(e) { if (e.target && /^ooo-(frame|mat|size)$/.test(e.target.name || '')) setTimeout(function () { sync(false); }, 0); }
    document.addEventListener('change', onChange);

    /* touch, mouse, keyboard */
    var pts = {}, base = null, tap = 0, moved = 0;
    function P2() { return Object.keys(pts).map(function (k) { return pts[k]; }); }
    function zoomAt(f, mx, my) { var x = st.x + (mx - st.W / 2) / st.s, y = st.y + (my - st.midY) / st.s, L = lim(); st.s = Math.max(L.min, Math.min(L.max, st.s * f)); st.x = x - (mx - st.W / 2) / st.s; st.y = y - (my - st.midY) / st.s; need(); }
    function free() { cancelAnimationFrame(st.anim); qa('[data-go]', box).forEach(function (b) { b.setAttribute('aria-pressed', false); }); }
    cv.addEventListener('pointerdown', function (e) { cv.setPointerCapture(e.pointerId); pts[e.pointerId] = { x: e.clientX, y: e.clientY }; moved = P2().length > 1 ? 99 : 0; base = null; });
    cv.addEventListener('pointermove', function (e) {
      var o = pts[e.pointerId]; if (!o) return; var dx = e.clientX - o.x, dy = e.clientY - o.y, all = P2();
      if (all.length === 1) { moved += Math.abs(dx) + Math.abs(dy); if (moved > 4) { free(); st.x -= dx / st.s; st.y -= dy / st.s; need(); } }
      o.x = e.clientX; o.y = e.clientY;
      if (all.length === 2) {
        var a = all[0], b = all[1], dist = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        if (base) { free(); st.x -= (mx - base.x) / st.s; st.y -= (my - base.y) / st.s; zoomAt(dist / base.d, mx, my); } base = { d: dist, x: mx, y: my };
      }
    });
    function up(e) {
      var was = P2().length; delete pts[e.pointerId]; base = null;
      if (e.type === 'pointerup' && was === 1 && moved < 8) {
        var now = Date.now();
        if (now - tap < 320) { tap = 0; var L = lim(); if (st.s > L.min * 1.3) go('all'); else { free(); var x = st.x + (e.clientX - st.W / 2) / st.s, y = st.y + (e.clientY - st.midY) / st.s; fly(Math.min(L.max, L.min * 3.4), x, y); } } else tap = now;
      }
    }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', function (e) { e.preventDefault(); free(); zoomAt(Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0016)), e.clientX, e.clientY); }, { passive: false });
    ['gesturestart', 'gesturechange'].forEach(function (n) { box.addEventListener(n, function (e) { e.preventDefault(); }); });
    box.addEventListener('touchmove', function (e) { if (!e.target.closest('.ooo-z__sw')) e.preventDefault(); }, { passive: false });
    box.addEventListener('click', function (e) {
      var g = e.target.closest('[data-go]'), p = e.target.closest('[data-pm]'); if (e.target.closest('.ooo-z__x')) return close();
      if (g) go(g.getAttribute('data-go')); if (p) { free(); fly(st.s * (p.getAttribute('data-pm') === '1' ? 1.6 : 1 / 1.6), st.x, st.y); }
    });
    function key(e) {
      if (e.key === 'Escape') { e.stopPropagation(); return close(); }
      if (e.key === 'Tab') { var f = qa('button:not(:disabled),canvas', box).filter(function (x) { return x.getClientRects().length; }), i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); return; }
      if (document.activeElement !== cv) return; var st1 = 60 / st.s;
      if (e.key === '+' || e.key === '=') zoomAt(1.3, st.W / 2, st.midY); else if (e.key === '-') zoomAt(1 / 1.3, st.W / 2, st.midY);
      else if (e.key === 'ArrowLeft') st.x -= st1; else if (e.key === 'ArrowRight') st.x += st1; else if (e.key === 'ArrowUp') st.y -= st1; else if (e.key === 'ArrowDown') st.y += st1; else return;
      e.preventDefault(); need();
    }
    document.addEventListener('keydown', key, true);
    function resize() { size(); if (st.go === 'all' || !box.classList.contains('is-in')) { var L = lim(); st.s = L.min; st.x = st.y = 0; } need(); }
    window.addEventListener('resize', resize);
    function close() {
      if (!V) return; V = null; cancelAnimationFrame(st.anim); document.removeEventListener('change', onChange); document.removeEventListener('keydown', key, true); window.removeEventListener('resize', resize);
      html.style.overflow = ov; box.remove(); if (last && last.focus) last.focus({ preventScroll: true });
    }
    V.st = st; V.geo = geo; V.lim = lim; V.go = go; V.pos = function (x, y) { return [X(x), Y(y)]; };
    sync(true); q('.ooo-z__x', box).focus({ preventScroll: true });
  }

  // caught at the window, first of all: while the theme is still loading it swallows clicks inside the page
  window.addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest || !t.closest('.ooo-z__in,.ooo-cfg__img') || document.body.classList.contains('ooo-is-sold')) return;
    var im = q('.ooo-cfg__img'); e.preventDefault(); e.stopPropagation(); open(im && /_DETAIL\./.test(im.getAttribute('src') || '') ? 'frame' : 'all');
  }, true);

  /* ---------- the way in: tap the picture, or the magnifier on it ---------- */
  function ui() {
    var stage = q('.ooo-cfg__stage'), im = q('.ooo-cfg__img'); if (!stage || !im || stage.__zoom || document.body.classList.contains('ooo-is-sold')) return; stage.__zoom = 1;
    var b = el('button', 'ooo-z__in', '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.4 15.4L20.5 20.5M10.5 7.8v5.4M7.8 10.5h5.4"/></svg><span>كبّر</span>');
    b.type = 'button'; b.setAttribute('aria-label', 'كبّر اللوحة وشوف تفاصيل البرواز والمات'); stage.appendChild(b);
    im.style.cursor = 'zoom-in';
    setTimeout(function () { Object.keys(A.frames || {}).forEach(function (k) { load(A.frames[k]).catch(function () {}); }); }, 3500);
  }
  var css = el('style'); css.textContent =
    '.ooo-z__in{position:absolute;z-index:3;right:10px;top:10px;display:flex;align-items:center;gap:7px;min-height:40px;padding:0 13px 0 15px;border:0;border-radius:999px;background:rgba(243,231,213,.94);color:#3B172A;box-shadow:0 1px 5px rgba(42,15,30,.28);font:inherit;font-size:13px;line-height:1;cursor:pointer;direction:rtl}' +
    '.ooo-z__in:focus-visible,.ooo-z button:focus-visible{outline:3px solid #3B172A;outline-offset:2px}' +
    '.ooo-z{position:fixed;inset:0;z-index:2147483000;background:#EFE4D3;color:#2A0F1E;direction:rtl;overflow:hidden;touch-action:none;-webkit-user-select:none;user-select:none;overscroll-behavior:contain}' +
    '.ooo-z__cv{position:absolute;inset:0;width:100%;height:100%;display:block;cursor:grab;touch-action:none;outline:0;opacity:0;transition:opacity .25s}.ooo-z.is-ready .ooo-z__cv{opacity:1}.ooo-z__cv:active{cursor:grabbing}' +
    '.ooo-z__top,.ooo-z__bot{position:absolute;inset-inline:0;background:#F3E7D5}.ooo-z__top{top:0;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:calc(8px + env(safe-area-inset-top,0px)) 18px 8px 8px;border-bottom:1px solid rgba(42,15,30,.12)}' +
    '.ooo-z__t{margin:0;line-height:1.5;min-width:0}.ooo-z__t b{display:block;font-size:16px;font-weight:600}.ooo-z__t span{display:block;font-size:12.5px;color:rgba(42,15,30,.72)}' +
    '.ooo-z__x{flex:none;width:44px;height:44px;border:0;border-radius:50%;background:none;color:inherit;display:grid;place-items:center;cursor:pointer}' +
    '.ooo-z__bot{bottom:0;padding:10px 12px calc(8px + env(safe-area-inset-bottom,0px));border-top:1px solid rgba(42,15,30,.12);text-align:center}' +
    '.ooo-z__go{display:flex;justify-content:center;gap:6px}.ooo-z__go button{min-height:42px;padding:0 13px;border:1px solid rgba(42,15,30,.28);border-radius:999px;background:#FBF6EE;color:inherit;font:inherit;font-size:13.5px;cursor:pointer;white-space:nowrap}' +
    '.ooo-z__go button[aria-pressed=true]{background:#3B172A;border-color:#3B172A;color:#F3E7D5}.ooo-z__h{margin:7px 0 0;font-size:11.5px;line-height:1.5;color:rgba(42,15,30,.66)}' +
    '.ooo-z__sw{display:flex;justify-content:center;gap:4px;margin-bottom:8px}.ooo-z__sw[hidden]{display:none}.ooo-z__s{width:44px;height:44px;padding:0;border:0;background:none;display:grid;place-items:center;cursor:pointer;border-radius:50%}' +
    '.ooo-z__s span{width:28px;height:28px;border-radius:50%;border:1px solid rgba(42,15,30,.3);box-sizing:border-box}.ooo-z__s span.wide{border-radius:7px}.ooo-z__s span.none{background:linear-gradient(135deg,transparent 47%,#3B172A 47%,#3B172A 53%,transparent 53%),#FBF6EE}' +
    '.ooo-z__s[aria-pressed=true]{box-shadow:inset 0 0 0 2px #3B172A}.ooo-z__pm{display:none}' +
    '@media(hover:hover) and (pointer:fine){.ooo-z__pm{position:absolute;left:22px;top:50%;transform:translateY(-50%);display:grid;gap:8px}.ooo-z__pm button{width:44px;height:44px;border:0;border-radius:50%;background:#3B172A;color:#F3E7D5;font-size:22px;line-height:1;cursor:pointer}.ooo-z__pm button:disabled{opacity:.35;cursor:default}}' +
    '@media(prefers-reduced-motion:reduce){.ooo-z__cv{transition:none}}';
  document.head.appendChild(css);
  var t = 0; function scan() {
    t = 0; if (!css.isConnected) document.head.appendChild(css);
    ui();
    if (V && !V.box.isConnected && q('.ooo-z__in')) { var k = V.st.go; V.close(); open(k); }   // the theme redrew the page under an open viewer: bring it back
  }
  ui(); new MutationObserver(function () { if (!t) t = setTimeout(scan, 80); }).observe(document.documentElement, { childList: true, subtree: true });
  window.oooZoom = { open: open, get v() { return V; } };
})();
