/* out of one: faster picture switching in the configurator (Majed, 1 Dec 2026: «بطيئة الاستجابه»).
   - The picture dims at once when a choice changes and comes back when the new one has loaded,
     so the tap is answered immediately.
   - Starts loading a picture as soon as a finger/mouse goes down on a chip (before the click).
   - After each picture, loads in the background the pictures one tap away (other mats for this
     frame, other frames for this mat, same view and size); skipped when the visitor saves data.
   Reads the configurator's own settings (window.oooCfg) and builds the same file names. */
(function () {
  var cache = {};
  function no() { var m = (document.title + ' ' + ((document.querySelector('h1') || {}).textContent || '')).match(/work\s*no\.?\s*(\d{3})/i); return m && m[1]; }
  function val(name, def) { var r = document.querySelector('.ooo-cfg input[name="ooo-' + name + '"]:checked'); return r ? r.value : def; }
  function view() { var b = document.querySelector('.ooo-cfg__views [aria-pressed="true"]'); return b ? b.getAttribute('data-view') : 'STUDIO'; }
  function url(C, n, f, m, v, size) {
    return C.mockBase + 'w' + n + '/' + n + '_' + f + '_' + m + '_' + C.matNames[m] + '_' + v + (v === 'ROOM' ? '_' + size : '') + '.webp';
  }
  function load(u) { if (cache[u]) return; var i = new Image(); i.decoding = 'async'; i.src = u; cache[u] = i; }
  function state(over) {
    var C = window.oooCfg, n = no(); if (!C || !n || !C.mockBase) return null;
    var s = { C: C, n: n, f: val('frame', 'F1'), m: val('mat', 'N'), v: view(), size: val('size', C.sizes[0].id) };
    for (var k in over) s[k] = over[k];
    return s;
  }
  function allowed(s, m) { return !(s.size === '70x105' && m !== 'N' && m !== 'HW6401'); }
  function around() {
    var c = navigator.connection; if (c && (c.saveData || /2g/.test(c.effectiveType || ''))) return;
    var s = state({}); if (!s) return;
    s.C.mats.forEach(function (m) { if (allowed(s, m.id)) load(url(s.C, s.n, s.f, m.id, s.v, s.size)); });
    s.C.frames.forEach(function (f) { load(url(s.C, s.n, f.id, s.m, s.v, s.size)); });
  }
  // tap answered at once: dim until the new picture is in
  function watch(img) {
    if (img.__oooFast) return; img.__oooFast = true;
    var stage = img.closest('.ooo-cfg__stage');
    new MutationObserver(function () {
      if (!img.complete && stage) stage.classList.add('ooo-loading');
    }).observe(img, { attributes: true, attributeFilter: ['src'] });
    function done() { if (stage) stage.classList.remove('ooo-loading'); if (window.requestIdleCallback) requestIdleCallback(around, { timeout: 1500 }); else setTimeout(around, 400); }
    img.addEventListener('load', done); img.addEventListener('error', function () { if (stage) stage.classList.remove('ooo-loading'); });
    if (img.complete) done();
  }
  // start the download on pointer down, before the click lands
  document.addEventListener('pointerdown', function (e) {
    var l = e.target.closest && e.target.closest('.ooo-cfg label[for]'); if (!l) return;
    var r = document.getElementById(l.getAttribute('for')); if (!r) return;
    var key = r.name.replace('ooo-', ''), o = {}; o[key === 'size' ? 'size' : key === 'frame' ? 'f' : key === 'mat' ? 'm' : '_'] = r.value;
    var s = state(o); if (s && (key === 'frame' || key === 'mat' || (key === 'size' && s.v === 'ROOM'))) load(url(s.C, s.n, s.f, s.m, s.v, s.size));
  }, true);
  var st = document.createElement('style');
  st.textContent = '.ooo-cfg__stage .ooo-cfg__img{transition:opacity .12s ease}.ooo-cfg__stage.ooo-loading .ooo-cfg__img{opacity:.55}';
  (document.head || document.documentElement).appendChild(st);
  var tries = 0, t = setInterval(function () {
    var img = document.querySelector('.ooo-cfg__img'); if (img) watch(img);
    if (++tries > 60) clearInterval(t);
  }, 250);
})();
