/* ooo-marquee (6 Dec 2026): home page only. The works in «معرض الأعمال» move slowly from right to left in an endless
   loop (they leave one side and come back on the other). Mouse on a work: the motion stops and the work grows a little.
   Waits for ooo-sold (figures get .ooo-checked), so a sold work is never copied into the loop.
   Off when the device asks for reduced motion (the gallery stays as it was). Rollback: delete this block and save. */
(function(){
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var SPEED = 34;                                    // px per second
  var st = document.createElement('style');
  st.textContent =
    '.ooo-frames.ooo-mq{display:block!important;position:relative;overflow:hidden;direction:ltr;padding:28px 0;margin-top:-28px!important;margin-bottom:-28px!important}' +
    '.ooo-mq-track{display:flex;width:max-content;animation:ooo-mq var(--ooo-mq-d,60s) linear infinite reverse;will-change:transform}' +
    '.ooo-mq-track:has(figure:hover),.ooo-mq-track.ooo-mq-hold{animation-play-state:paused}' +
    '.ooo-mq-track>figure{direction:rtl;flex:0 0 auto;margin:0!important}' +
    'body.ooo-anim .ooo-frames.ooo-mq figure{transition-delay:0s}' +
    '.ooo-mq .ooo-frame{transform:none!important}' +
    '.ooo-mq .ooo-void--art{transition:transform .6s cubic-bezier(.16,1,.3,1)}' +
    '.ooo-mq figure:hover .ooo-void--art{transform:scale(1.06)}' +
    // captions centred under each work: number, title, status (Majed, 6 Dec)
    '.ooo-mq-track>figure{display:flex!important;flex-direction:column;align-items:center;text-align:center!important}' +
    '.ooo-mq-track>figure>.ooo-frame{align-self:stretch;order:0}.ooo-mq-track>figure>figcaption{display:contents}' +
    '.ooo-mq-track>figure>figcaption>span:first-child{order:1;margin-top:22px}' +
    '.ooo-mq-track>figure>.ooo-live__title{order:2;margin:6px 0 4px!important;text-align:center!important}' +
    '.ooo-mq-track>figure>figcaption>span:last-child{order:3}' +
    '@keyframes ooo-mq{from{transform:translateX(0)}to{transform:translateX(calc(-1 * var(--ooo-mq-w,0px)))}}';
  document.head.appendChild(st);

  function isHome(){ var b=document.body; return b && b.classList.contains('index') && !b.classList.contains('ooo-cat') && location.pathname==='/'; }

  function build(fr, src){
    var vw = document.documentElement.clientWidth;
    // full width of the window, whatever the page container is
    fr.style.width = vw + 'px'; fr.style.left = '0px';
    var r = fr.getBoundingClientRect(); fr.style.left = (-r.left) + 'px';
    var fw = src.w, gap = src.gap, n = src.figs.length;
    if (vw < 700){ fw = Math.round(vw * 0.56); gap = 24; }   // phone: one big work at a time instead of the small two-column size
    var setW = n * (fw + gap), k = Math.max(1, Math.ceil(vw / setW));
    var track = document.createElement('div'); track.className = 'ooo-mq-track'; track.style.gap = gap + 'px';
    for (var copy = 0; copy < 2 * k; copy++){
      for (var i = n - 1; i >= 0; i--){            // newest first, as the gallery shows them now from left to right
        var f = copy === 0 ? src.figs[i] : src.figs[i].cloneNode(true);
        if (copy){ f.classList.add('ooo-mq-clone'); f.setAttribute('aria-hidden','true');
          f.querySelectorAll('a').forEach(function(a){ a.setAttribute('tabindex','-1'); }); }
        f.style.width = fw + 'px';
        track.appendChild(f);
      }
    }
    var unit = k * setW;
    track.style.setProperty('--ooo-mq-w', unit + 'px');
    track.style.setProperty('--ooo-mq-d', (unit / SPEED) + 's');
    fr.innerHTML = ''; fr.appendChild(track); fr.classList.add('ooo-mq');
    track.addEventListener('touchstart', function(){ track.classList.add('ooo-mq-hold'); }, {passive:true});
    track.addEventListener('touchend', function(){ setTimeout(function(){ track.classList.remove('ooo-mq-hold'); }, 1200); }, {passive:true});
  }

  var SRC = null;
  function tryBuild(){
    if (!isHome()) return;
    var fr = document.querySelector('#ooo-home .ooo-frames');
    if (!fr || fr.classList.contains('ooo-mq')) return;
    var figs = [].slice.call(fr.querySelectorAll(':scope > figure'));
    if (!figs.length || figs.some(function(f){ return f.classList.contains('ooo-live') && !f.classList.contains('ooo-checked'); })) return;
    var cs = getComputedStyle(fr);
    SRC = { figs: figs, w: Math.round(figs[0].getBoundingClientRect().width), gap: parseFloat(cs.columnGap) || 32 };
    if (SRC.w < 40) return;
    build(fr, SRC);
  }
  var tries = 0, t = setInterval(function(){ tryBuild(); if (++tries > 60) clearInterval(t); }, 300);
  tryBuild();

  // new window size: put the original works back in the grid and build again
  var rt, lastW = document.documentElement.clientWidth; window.addEventListener('resize', function(){
    clearTimeout(rt); rt = setTimeout(function(){
      var w = document.documentElement.clientWidth; if (w === lastW) return; lastW = w;   // phones fire resize on scroll (address bar)
      var fr = document.querySelector('#ooo-home .ooo-frames.ooo-mq'); if (!fr || !SRC) return;
      fr.classList.remove('ooo-mq'); fr.removeAttribute('style'); fr.innerHTML = '';
      SRC.figs.forEach(function(f){ f.style.width = ''; fr.appendChild(f); });
      SRC = null; tryBuild();
    }, 300);
  });
})();
