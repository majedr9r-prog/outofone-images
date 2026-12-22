
/* ooo-room v5 (day/night rooms: Majed's mockups, camera 10% closer around the work, work centred, ruler icon, zoom on the work only, frame detail; 19 Dec 2026; code/ooo-room.js) */
window.OOO_ROOM_ASSETS={"rooms":{"kingdom-portrait":"https://cdn.jsdelivr.net/gh/majedr9r-prog/outofone-images@2c40995cbe3d48450e6233ca22eb76f7a944f4e6/room/rooms/kingdom-portrait.webp","kingdom-landscape":"https://cdn.jsdelivr.net/gh/majedr9r-prog/outofone-images@2c40995cbe3d48450e6233ca22eb76f7a944f4e6/room/rooms/kingdom-landscape.webp","vinyl-portrait":"https://cdn.jsdelivr.net/gh/majedr9r-prog/outofone-images@2c40995cbe3d48450e6233ca22eb76f7a944f4e6/room/rooms/vinyl-portrait.webp","vinyl-landscape":"https://cdn.jsdelivr.net/gh/majedr9r-prog/outofone-images@2c40995cbe3d48450e6233ca22eb76f7a944f4e6/room/rooms/vinyl-landscape.webp"},"frames":{"F1":"https://cdn.jsdelivr.net/gh/majedr9r-prog/outofone-images@2c40995cbe3d48450e6233ca22eb76f7a944f4e6/room/frames/F1.webp","F2":"https://cdn.jsdelivr.net/gh/majedr9r-prog/outofone-images@2c40995cbe3d48450e6233ca22eb76f7a944f4e6/room/frames/F2.webp","F3":"https://cdn.jsdelivr.net/gh/majedr9r-prog/outofone-images@2c40995cbe3d48450e6233ca22eb76f7a944f4e6/room/frames/F3.webp","F4":"https://cdn.jsdelivr.net/gh/majedr9r-prog/outofone-images@2c40995cbe3d48450e6233ca22eb76f7a944f4e6/room/frames/F4.webp","F5":"https://cdn.jsdelivr.net/gh/majedr9r-prog/outofone-images@2c40995cbe3d48450e6233ca22eb76f7a944f4e6/room/frames/F5.webp","F6":"https://cdn.jsdelivr.net/gh/majedr9r-prog/outofone-images@2c40995cbe3d48450e6233ca22eb76f7a944f4e6/room/frames/F6.webp"},"photos":{"002":"https://cdn.jsdelivr.net/gh/majedr9r-prog/outofone-images@2c40995cbe3d48450e6233ca22eb76f7a944f4e6/w002/gallery/002_main.jpg","003":"https://cdn.jsdelivr.net/gh/majedr9r-prog/outofone-images@2c40995cbe3d48450e6233ca22eb76f7a944f4e6/w003/web/003_main_1000x1500.jpg","004":"https://cdn.jsdelivr.net/gh/majedr9r-prog/outofone-images@2c40995cbe3d48450e6233ca22eb76f7a944f4e6/w004/web/004_main_1500x1000.jpg","005":"https://cdn.jsdelivr.net/gh/majedr9r-prog/outofone-images@2c40995cbe3d48450e6233ca22eb76f7a944f4e6/w005/web/005_main_1500x1000.jpg","006":"https://cdn.jsdelivr.net/gh/majedr9r-prog/outofone-images@2c40995cbe3d48450e6233ca22eb76f7a944f4e6/w006/web/006_main_1280x854.jpg","007":"https://cdn.jsdelivr.net/gh/majedr9r-prog/outofone-images@2c40995cbe3d48450e6233ca22eb76f7a944f4e6/w007/web/007_main_1280x853.jpg","008":"https://cdn.jsdelivr.net/gh/majedr9r-prog/outofone-images@2c40995cbe3d48450e6233ca22eb76f7a944f4e6/w008/web/008_main_1200x1800.jpg","009":"https://cdn.jsdelivr.net/gh/majedr9r-prog/outofone-images@2c40995cbe3d48450e6233ca22eb76f7a944f4e6/w009/web/009_main_1500x1000.jpg","010":"https://cdn.jsdelivr.net/gh/majedr9r-prog/outofone-images@2c40995cbe3d48450e6233ca22eb76f7a944f4e6/w010/web/010_main_1000x1500.jpg","011":"https://cdn.jsdelivr.net/gh/majedr9r-prog/outofone-images@1cc11d143cac6f782104e5511ed29af74a911569/w011/web/011_main_1280x854.jpg","012":"https://cdn.jsdelivr.net/gh/majedr9r-prog/outofone-images@2278fb6c09ced8b9da1966cd44c390d915abd9b3/w012/web/012_main_1500x1000.jpg"}};
/* ooo-room v2 · «في الغرفة» drawn live (Majed, 18 Dec 2026, package out-of-one-salla v2).
   Two rooms: ليلية = kingdom, نهارية = vinyl; portrait/landscape plate by the photo's shape.
   Geometry is room-scale.mjs v2 verbatim (outerDimensions, sceneScale, placement, rulerPosition, backdropRect).
   Reads the configurator's choice from the ROOM image it already loads (…/NNN_<F>_<mat>_<Name>_ROOM_<size>.webp),
   so ooo-cfg itself is not edited. Anything fails → the old ROOM image stays as it was. */
(function () {
  if (window.__oooRoom) return; window.__oooRoom = 1;
  var A = window.OOO_ROOM_ASSETS || {};               // {rooms:{'kingdom-portrait':url,…}, frames:{F1:url,…}, photos:{'008':url,…}}
  var LAYOUT = {
    kingdom: {
      landscape: { cx: 0.45454545454545453, cy: 0.2887700534759358, wallWidthCm: 144.2159383033419, wallZoom: 1.045, wallOriginX: 0.66, wallOriginY: 0, maxOuterWidthCm: 123.6, maxOuterHeightCm: 88.6 },
      portrait: { cx: 0.464349376114082, cy: 0.40855614973262033, wallWidthCm: 139.3788819875776, wallZoom: 1.205, wallOriginX: 0.829, wallOriginY: 0, maxOuterWidthCm: 88.6, maxOuterHeightCm: 123.6 }
    },
    vinyl: {
      landscape: { cx: 0.5, cy: 0.3536541889483066, wallWidthCm: 138.86138613861385, wallZoom: 1.0291574271236958, wallOriginX: 0.5, wallOriginY: 0.45, maxOuterWidthCm: 123.6, maxOuterHeightCm: 88.6 },
      portrait: { cx: 0.5445632798573975, cy: 0.4285204991087344, wallWidthCm: 138.86138613861385, wallZoom: 1.3147351425035696, wallOriginX: 0.1, wallOriginY: 0.515, maxOuterWidthCm: 88.6, maxOuterHeightCm: 123.6 }
    }
  };
  // same values as the configurator (CFG.frames faceCm, CFG.mats, CFG.matCm)
  var FACE = { F1: 2, F2: 2, F6: 2, F3: 2, F4: 4.3, F5: 4.3 };
  var MATC = { HW6401: '#D0C9AD', HW6501: '#622628', HW6302: '#4D5651', HW6102: '#707070', HW6100: '#252525', WHITE: '#F2F2F2' };
  var MAT_CM = 5, SIZES = [[40, 60], [50, 75], [70, 105]];
  var IMG_W = 1122, IMG_H = 1402;

  /* ---------- room-scale.mjs v2 ---------- */
  function outerDimensions(c) {
    if (![c.widthCm, c.heightCm, c.matCm, c.faceCm].every(isFinite) || c.widthCm <= 0 || c.heightCm <= 0 || c.matCm < 0 || c.faceCm < 0) throw new RangeError('dims');
    var extra = 2 * (c.faceCm + c.matCm); return { width: c.widthCm + extra, height: c.heightCm + extra };
  }
  function sceneScale(p, variants) {
    var w = p.wallWidthCm, mx = p.maxOuterWidthCm, my = p.maxOuterHeightCm, cx = p.cx, cy = p.cy;
    if (![w, mx, my, cx, cy].every(isFinite) || w <= 0 || mx <= 0 || my <= 0 || cx * w < mx / 2 || (1 - cx) * w < mx / 2 ||
        cy * w * 1.25 < my / 2 || (1 - cy) * w * 1.25 < my / 2 || !variants.length) throw new RangeError('calibration');
    variants.forEach(function (c) { var o = outerDimensions(c); if (o.width > mx + 1e-7 || o.height > my + 1e-7) throw new RangeError('unverified variant'); });
    return 1 / w;
  }
  function placement(u, c) {
    var o = outerDimensions(c);
    return { frameWidth: u * o.width, frameHeight: u * o.height * .8, printWidth: u * c.widthCm, printHeight: u * c.heightCm * .8, frameEdge: u * c.faceCm, matEdge: u * c.matCm };
  }
  function rulerPosition(cx, cy, fw, fh) {
    var l = cx - fw / 2, r = cx + fw / 2, t = cy - fh / 2, b = cy + fh / 2;
    var x = l >= .081 || l >= 1 - r ? l - Math.min(.044, l / 2) : r + Math.min(.044, (1 - r) / 2);
    var y = t >= .065 || t >= 1 - b ? t - Math.min(.0352, t / 2) : b + Math.min(.0352, (1 - b) / 2);
    return { x: x, y: y };
  }
  function backdropRect(p, iw, ih, W, H) {
    var z = p.wallZoom, ax = p.wallOriginX, ay = p.wallOriginY;
    var s = Math.max(W / iw, H / ih) * z, w = iw * s, h = ih * s;
    return { x: (W * z - w) / 2 + W * ax * (1 - z), y: (H * z - h) / 2 + H * ay * (1 - z), width: w, height: h };
  }

  // Majed (18 Dec, 21:46): the room must look exactly like his mockups, so the whole picture is shown with no extra zoom.
  // The wall point (cx, cy) and the cm scale are moved from the zoomed view to the full picture, so the work hangs on
  // the same spot of the wall at the same real size.
  function fullView(p) {
    var b = backdropRect(p, IMG_W, IMG_H, 1, 1.25), q = { wallZoom: 1, wallOriginX: .5, wallOriginY: .5 };
    var f = backdropRect(q, IMG_W, IMG_H, 1, 1.25);
    var u = (p.cx - b.x) / b.width, v = (p.cy * 1.25 - b.y) / b.height;
    return { cx: f.x + u * f.width, cy: (f.y + v * f.height) / 1.25, wallWidthCm: p.wallWidthCm * b.width / f.width,
      wallZoom: 1, wallOriginX: .5, wallOriginY: .5, maxOuterWidthCm: p.maxOuterWidthCm, maxOuterHeightCm: p.maxOuterHeightCm };
  }
  // Majed (19 Dec): the work hangs in the middle of the picture, left to right. Only the spot moves: the scale is still
  // worked out from the brief's spot, so every size stays exactly as before.
  ['kingdom', 'vinyl'].forEach(function (r) { ['landscape', 'portrait'].forEach(function (d) {
    var q = fullView(LAYOUT[r][d]), ref = {}; for (var k in q) ref[k] = q[k];
    q.scaleRef = ref; q.cx = .5;
    // Majed (19 Dec, 01:23): camera a little closer (10%), around the work. Room and work grow together, so real sizes hold;
    // the largest frame still fits inside the picture in every room.
    q.camZoom = 1.1; q.wallZoom = 1.1; q.wallOriginX = q.cx; q.wallOriginY = q.cy;
    LAYOUT[r][d] = q;
  }); });

  /* ---------- state ---------- */
  var KEY = 'ooo_room_v2';
  var st = { room: 'vinyl', ruler: false };
  try { var sv = JSON.parse(sessionStorage.getItem(KEY) || '{}'); if (sv.room === 'kingdom' || sv.room === 'vinyl') st.room = sv.room; st.ruler = !!sv.ruler; } catch (e) {}
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }

  var cache = {};
  function load(url) {
    if (!cache[url]) cache[url] = new Promise(function (ok, no) {
      var im = new Image(); im.decoding = 'async';
      im.onload = function () { ok(im); }; im.onerror = function () { delete cache[url]; no(new Error('load ' + url.slice(0, 40))); }; im.src = url;
    });
    return cache[url];
  }
  function photoUrl(no) {
    if (A.photos && A.photos[no]) return A.photos[no];
    var m = document.querySelector('meta[property="og:image"]');            // same photo the configurator uses
    if (m && m.content) return m.content;
    var svg = document.querySelector('.ooo-cfg__media svg image');
    return svg ? svg.getAttribute('href') : null;
  }
  function parse(src) {
    var m = /\/(\d{3})_(F\d)_([A-Z0-9]+)_[^\/_]+_ROOM_(\d+)x(\d+)\.webp/.exec(src || '');
    return m ? { no: m[1], frame: m[2], mat: m[3], s: +m[4], l: +m[5] } : null;
  }

  /* ---------- drawing ---------- */
  function strip(ctx, tex, len, face, x, y, angle) {        // one frame side: texture tiled along its length, inner edge on top
    ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
    ctx.drawImage(tex, 0, 0, tex.width, tex.height, 0, 0, len, face);   // grain runs along the side, one piece, no seams
    ctx.restore();
  }
  function side(ctx, pts) { ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (var i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.closePath(); }
  var FINE = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches, ZOOM = 2.5;
  function render(cv, W, H, plate, bg, tex, photo, c, land) {
    var dpr = Math.min(window.devicePixelRatio || 1, 3);
    if (FINE) dpr = Math.min(dpr * ZOOM, 2600 / W);        // drawn finer, so the hover zoom stays sharp
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px';
    var ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.imageSmoothingQuality = 'high';
    var b = backdropRect(plate, IMG_W, IMG_H, W, H);
    ctx.drawImage(bg, b.x, b.y, b.width, b.height);
    var variants = [];
    SIZES.forEach(function (sz) { [2, 4.3].forEach(function (f) { [0, MAT_CM].forEach(function (m) {
      variants.push(land ? { widthCm: sz[1], heightCm: sz[0], faceCm: f, matCm: m } : { widthCm: sz[0], heightCm: sz[1], faceCm: f, matCm: m });
    }); }); });
    var u = sceneScale(plate.scaleRef || plate, variants) * (plate.camZoom || 1), g = placement(u, c);
    var cx = W * plate.cx, cy = H * plate.cy, fw = W * g.frameWidth, fh = H * g.frameHeight;
    var pw = W * g.printWidth, ph = H * g.printHeight, face = W * g.frameEdge, mat = W * g.matEdge;
    var x0 = cx - fw / 2, y0 = cy - fh / 2;
    // shadow outside the frame only
    ctx.save(); ctx.shadowColor = 'rgba(20,10,8,.42)'; ctx.shadowBlur = Math.max(6, fw * .07); ctx.shadowOffsetY = Math.max(2, fw * .025);
    ctx.fillStyle = '#000'; ctx.fillRect(x0, y0, fw, fh); ctx.restore();
    // mat (or nothing) and the print
    if (mat > 0) { ctx.fillStyle = MATC[c.matId]; ctx.fillRect(x0 + face, y0 + face, fw - 2 * face, fh - 2 * face); }
    var px = cx - pw / 2, py = cy - ph / 2, ir = photo.width / photo.height, pr = pw / ph, sx = 0, sy = 0, sw = photo.width, sh = photo.height;
    if (ir > pr) { sw = photo.height * pr; sx = (photo.width - sw) / 2; } else if (ir < pr) { sh = photo.width / pr; sy = (photo.height - sh) / 2; }
    ctx.drawImage(photo, sx, sy, sw, sh, px, py, pw, ph);
    // frame: four mitred sides from the real moulding texture
    var L = x0, T = y0, R = x0 + fw, B = y0 + fh, f = face;
    ctx.save(); side(ctx, [L, B, R, B, R - f, B - f, L + f, B - f]); ctx.clip(); strip(ctx, tex, fw, f, L, B - f, 0); ctx.restore();                 // bottom
    ctx.save(); side(ctx, [L, T, R, T, R - f, T + f, L + f, T + f]); ctx.clip(); strip(ctx, tex, fw, f, R, T + f, Math.PI); ctx.restore();          // top
    ctx.save(); side(ctx, [L, T, L + f, T + f, L + f, B - f, L, B]); ctx.clip(); strip(ctx, tex, fh, f, L + f, T, Math.PI / 2); ctx.restore();     // left
    ctx.save(); side(ctx, [R, T, R, B, R - f, B - f, R - f, T + f]); ctx.clip(); strip(ctx, tex, fh, f, R - f, B, -Math.PI / 2); ctx.restore();    // right
    var lw = Math.max(.6, f * .06);
    ctx.save(); ctx.lineWidth = lw; ctx.lineCap = 'butt';
    function ln(a, b2, c2, d, col) { ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(a, b2); ctx.lineTo(c2, d); ctx.stroke(); }
    ln(L + f, T + f, L + f, B - f, 'rgba(255,255,255,.22)'); ln(L + f, T + f, R - f, T + f, 'rgba(255,255,255,.16)');     // inner lip catches the light
    ln(R - f, T + f, R - f, B - f, 'rgba(0,0,0,.35)'); ln(L + f, B - f, R - f, B - f, 'rgba(0,0,0,.30)');
    ln(L, T, L, B, 'rgba(255,255,255,.12)'); ln(L, T, R, T, 'rgba(255,255,255,.10)');                                 // outer edge
    ctx.lineWidth = Math.max(.8, f * .1); ln(R, T, R, B, 'rgba(0,0,0,.28)'); ln(L, B, R, B, 'rgba(0,0,0,.32)');         // frame depth on the shaded sides
    ctx.lineWidth = Math.max(.5, f * .03);
    [[L, T, L + f, T + f], [R, T, R - f, T + f], [L, B, L + f, B - f], [R, B, R - f, B - f]].forEach(function (m) { ln(m[0], m[1], m[2], m[3], 'rgba(0,0,0,.28)'); });   // mitre joints
    ctx.restore();
    // the frame casts a soft shadow inside, onto the mat or the print (top and left)
    var sh = Math.max(1.5, f * .35), ix = L + f, iy = T + f, iw = fw - 2 * f, ih = fh - 2 * f, gr;
    ctx.save(); ctx.beginPath(); ctx.rect(ix, iy, iw, ih); ctx.clip();
    gr = ctx.createLinearGradient(0, iy, 0, iy + sh); gr.addColorStop(0, 'rgba(0,0,0,.30)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gr; ctx.fillRect(ix, iy, iw, sh);
    gr = ctx.createLinearGradient(ix, 0, ix + sh, 0); gr.addColorStop(0, 'rgba(0,0,0,.22)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gr; ctx.fillRect(ix, iy, sh, ih);
    ctx.restore();
    return { g: g, cx: cx, cy: cy, pw: pw, ph: ph, fw: fw, fh: fh };
  }
  function drawRuler(cv, W, H, plate, geo, c) {
    var ctx = cv.getContext('2d'), r = rulerPosition(plate.cx, plate.cy, geo.g.frameWidth, geo.g.frameHeight);
    var vx = W * r.x, hy = H * r.y, px = geo.cx - geo.pw / 2, py = geo.cy - geo.ph / 2, fs = Math.max(9.5, Math.min(.024 * W, 11.5));
    var ff = (getComputedStyle(document.body).fontFamily || '') + ', system-ui, -apple-system, "Segoe UI", sans-serif';
    ctx.save(); ctx.lineCap = 'butt';
    function line(x1, y1, x2, y2) {
      ctx.strokeStyle = 'rgba(243,231,213,.85)'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.strokeStyle = '#3B172A'; ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    }
    function tick(x, y, horiz) { var t = 3.5; if (horiz) line(x, y - t, x, y + t); else line(x - t, y, x + t, y); }
    line(vx, py, vx, py + geo.ph); tick(vx, py, false); tick(vx, py + geo.ph, false);          // print height, image edge to edge
    line(px, hy, px + geo.pw, hy); tick(px, hy, true); tick(px + geo.pw, hy, true);           // print width
    function label(txt, x, y) {
      ctx.font = '400 ' + fs + 'px ' + ff; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = 'rtl';
      var w = ctx.measureText(txt).width + fs * 1.1, h = fs + 5, rr = h / 2;
      x = Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, x)); y = Math.max(h / 2 + 2, Math.min(H - h / 2 - 2, y));
      ctx.fillStyle = 'rgba(243,231,213,.9)'; ctx.beginPath();                              // small rounded tag
      ctx.moveTo(x - w / 2 + rr, y - h / 2); ctx.arcTo(x + w / 2, y - h / 2, x + w / 2, y + h / 2, rr); ctx.arcTo(x + w / 2, y + h / 2, x - w / 2, y + h / 2, rr);
      ctx.arcTo(x - w / 2, y + h / 2, x - w / 2, y - h / 2, rr); ctx.arcTo(x - w / 2, y - h / 2, x + w / 2, y - h / 2, rr); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#3B172A'; ctx.fillText(txt, x, y + .5);
    }
    label(c.heightCm + ' سم', vx, geo.cy);
    label(c.widthCm + ' سم', geo.cx, hy);
    ctx.restore();
  }

  /* ---------- UI ---------- */
  function ui(media) {
    var stage = media.querySelector('.ooo-cfg__stage'), img = media.querySelector('.ooo-cfg__img');
    if (!stage || !img || stage.__room) return; stage.__room = 1;
    var wrap = document.createElement('div'); wrap.className = 'ooo-room'; wrap.hidden = true;
    var cv = document.createElement('canvas'); cv.className = 'ooo-room__cv'; cv.setAttribute('role', 'img'); wrap.appendChild(cv);
    var bar = document.createElement('button'); bar.type = 'button'; bar.className = 'ooo-room__rule'; bar.setAttribute('data-rule', '1');
    bar.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="2.5" y="8" width="19" height="8" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.6"/>' +
      '<path d="M6.5 8v3.2M10 8v2.2M13.5 8v3.2M17 8v2.2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
    wrap.appendChild(bar);
    stage.appendChild(wrap);
    var views = media.querySelector('.ooo-cfg__views'), orig = views && views.querySelector('[data-view="ROOM"]');
    if (!orig) return;
    // «في الغرفة» is replaced by two view buttons; they carry data-view="ROOM", so the configurator handles them as its own room view
    var rb = {};
    [['vinyl', 'غرفة نهارية'], ['kingdom', 'غرفة ليلية']].forEach(function (r) {
      var b = document.createElement('button'); b.type = 'button'; b.setAttribute('data-view', 'ROOM'); b.setAttribute('data-oroom', r[0]);
      b.setAttribute('aria-pressed', 'false'); b.textContent = r[1]; rb[r[0]] = b;
      b.addEventListener('click', function () { st.room = r[0]; save(); setTimeout(draw, 0); });   // runs before the configurator's own handler
    });
    orig.insertAdjacentElement('afterend', rb.kingdom); orig.insertAdjacentElement('afterend', rb.vinyl);
    orig.hidden = true; orig.classList.add('ooo-room__old');
    if (orig.getAttribute('aria-pressed') === 'true') { orig.setAttribute('aria-pressed', 'false'); rb[st.room].setAttribute('aria-pressed', 'true'); }
    var note = document.createElement('p'); note.className = 'ooo-cfg__hint ooo-room__dims'; note.hidden = true; views.insertAdjacentElement('afterend', note);
    var seq = 0, lastBox = null;
    function pressed() {
      if (orig.getAttribute('aria-pressed') !== 'true') { rb.vinyl.setAttribute('aria-pressed', st.room === 'vinyl'); rb.kingdom.setAttribute('aria-pressed', st.room === 'kingdom'); }
      bar.setAttribute('aria-pressed', st.ruler); var t = st.ruler ? 'إخفاء المقاس' : 'إظهار المقاس'; bar.setAttribute('aria-label', t); bar.title = t;
    }
    function off() { wrap.hidden = true; note.hidden = true; unzoom(); img.style.visibility = ''; stage.style.minHeight = ''; }
    function draw() {
      var c0 = parse(img.getAttribute('src'));
      if (!c0) { off(); return; }
      pressed();
      var my = ++seq, pu = photoUrl(c0.no);
      if (!pu) { off(); return; }
      if (wrap.hidden) img.style.visibility = 'hidden';   // no flash of the old room picture while the new one loads
      load(pu).then(function (photo) {
        var land = photo.width > photo.height, dir = land ? 'landscape' : 'portrait', plate = LAYOUT[st.room][dir];
        return Promise.all([load(A.rooms[st.room + '-' + dir]), load(A.frames[c0.frame])]).then(function (r) {
          if (my !== seq) return;
          // the 4:5 box the ROOM image occupies (object-fit: contain), measured, not the screen
          var sr = stage.getBoundingClientRect(), ir = img.getBoundingClientRect();
          if (img.complete && !(img.naturalWidth > 0)) {   // no old ROOM picture for this choice: keep the last good box (or a 4:5 box)
            var mh = lastBox ? lastBox.h : Math.min(sr.width * 1.25, window.innerHeight * .6);
            stage.style.minHeight = mh + 'px'; sr = stage.getBoundingClientRect();
            var mw = lastBox ? lastBox.w : mh * .8;
            ir = { left: sr.left + (sr.width - mw) / 2, top: sr.top, width: mw, height: mh };
          } else if (img.naturalWidth > 0) { stage.style.minHeight = ''; sr = stage.getBoundingClientRect(); ir = img.getBoundingClientRect(); lastBox = { w: ir.width, h: ir.height }; }
          var bw = ir.width || sr.width, bh = ir.height || sr.height, W = Math.min(bw, bh * .8), H = W * 1.25;
          if (!(W > 40)) throw new Error('box');
          var c = land ? { widthCm: c0.l, heightCm: c0.s } : { widthCm: c0.s, heightCm: c0.l };
          c.faceCm = FACE[c0.frame]; c.matCm = c0.mat === 'N' ? 0 : MAT_CM; c.matId = c0.mat;
          if (c.matCm && !MATC[c0.mat]) throw new Error('mat');
          var geo = render(cv, W, H, plate, r[0], r[1], photo, c, land);
          if (st.ruler) drawRuler(cv, W, H, plate, geo, c);
          var o = outerDimensions(c);
          wrap.style.left = (ir.left - sr.left + (bw - W) / 2) + 'px'; wrap.style.top = (ir.top - sr.top + (bh - H) / 2) + 'px';
          cv.setAttribute('aria-label', 'اللوحة في ' + (st.room === 'kingdom' ? 'غرفة ليلية' : 'غرفة نهارية') + '، مقاس الطباعة ' + c.widthCm + '×' + c.heightCm + ' سم');
          note.textContent = st.ruler ? 'مقاس الطباعة ' + rl(c.widthCm + '×' + c.heightCm) + ' سم · المقاس الخارجي مع البرواز' + (c.matCm ? ' والمات ' : ' ') + rl(fmt(o.width) + '×' + fmt(o.height)) + ' سم' : '';
          note.hidden = !st.ruler;
          wrap.hidden = false; img.style.visibility = 'hidden';
          window.__oooRoomLast = { room: st.room, dir: dir, W: W, H: H, c: c, outer: o, frame: [geo.cx - geo.fw / 2, geo.cy - geo.fh / 2, geo.fw, geo.fh], print: [geo.pw, geo.ph], ruler: st.ruler };
        });
      }).catch(function () { if (my === seq) { wrap.hidden = true; img.style.visibility = ''; } });   // old ROOM image stays
    }
    function rl(t) { return '\u2067' + t + '\u2069'; }   // same as the configurator's size labels: width on the right, read first
    function fmt(n) { return (Math.round(n * 10) / 10).toString(); }
    bar.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); st.ruler = !st.ruler; save(); draw(); });
    // hover zoom (mouse only): the room and the work grow together around the pointer
    function unzoom() { cv.style.transform = ''; wrap.classList.remove('is-zoom'); }
    if (FINE) {
      wrap.addEventListener('mousemove', function (e) {
        if (e.target.closest('.ooo-room__rule')) { unzoom(); return; }
        var r = wrap.getBoundingClientRect(), fx = window.__oooRoomLast && window.__oooRoomLast.frame, mx = e.clientX - r.left, my = e.clientY - r.top;
        // the point under the pointer does not move when zooming around it, so the plain frame box can be tested
        if (!fx || mx < fx[0] || my < fx[1] || mx > fx[0] + fx[2] || my > fx[1] + fx[3]) { unzoom(); wrap.style.cursor = ''; return; }
        wrap.style.cursor = 'zoom-in';
        cv.style.transformOrigin = (e.clientX - r.left) + 'px ' + (e.clientY - r.top) + 'px';
        cv.style.transform = 'scale(' + ZOOM + ')'; wrap.classList.add('is-zoom');
      });
      wrap.addEventListener('mouseleave', unzoom);
    }
    new MutationObserver(draw).observe(img, { attributes: true, attributeFilter: ['src'] });
    img.addEventListener('load', draw); img.addEventListener('error', draw);
    if (window.ResizeObserver) new ResizeObserver(function () { if (!wrap.hidden) draw(); }).observe(stage);
    window.addEventListener('orientationchange', function () { setTimeout(draw, 300); });
    draw();
    setTimeout(function () {                              // warm the room pictures so the first click is quick
      var c0 = parse(img.getAttribute('src')) || { no: (/work no\.\s*(\d{3})/.exec(document.title) || [])[1] };
      var pu = c0.no && photoUrl(c0.no); if (pu) load(pu).catch(function () {});
      Object.keys(A.rooms).forEach(function (k) { load(A.rooms[k]).catch(function () {}); });
      Object.keys(A.frames).forEach(function (k) { load(A.frames[k]).catch(function () {}); });
    }, 2500);
  }
  var css = document.createElement('style');
  css.textContent = '.ooo-room{position:absolute;z-index:2;line-height:0;overflow:hidden}.ooo-room[hidden]{display:none!important}' +
    '.ooo-cfg__views .ooo-room__old{display:none!important}.ooo-room__cv{display:block;transition:transform .18s ease-out;will-change:transform}' +

    '.ooo-room__rule{position:absolute;left:10px;bottom:10px;width:34px;height:34px;padding:0;border:0;border-radius:50%;display:flex;align-items:center;justify-content:center;' +
    'background:rgba(243,231,213,.92);color:#3B172A;box-shadow:0 1px 4px rgba(42,15,30,.25);cursor:pointer;transition:opacity .15s}' +
    '.ooo-room__rule[aria-pressed=true]{background:#3B172A;color:#F3E7D5}.ooo-room__rule:focus-visible{outline:2px solid #3B172A;outline-offset:2px}' +
    '.ooo-room.is-zoom .ooo-room__rule{opacity:0}.ooo-room__dims{direction:rtl}' +
    '@media (prefers-reduced-motion:reduce){.ooo-room__cv{transition:none}}';
  document.head.appendChild(css);
  function scan() { var m = document.querySelector('.ooo-cfg__media'); if (m) ui(m); }
  scan(); new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
})();
