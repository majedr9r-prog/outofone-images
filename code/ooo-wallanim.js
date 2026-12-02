/* ooo-wallanim (2 Dec 2026): gallery frames rise in once when the gallery comes into view. No observer = no animation (frames stay visible). */
(function(){
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var io = new IntersectionObserver(function(es){
    es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('ooo-in'); io.unobserve(e.target); } });
  }, {threshold:0.15});
  function hook(){
    var fs = document.querySelectorAll('.ooo-frames:not([data-ooo-anim])');
    if (fs.length) document.body.classList.add('ooo-anim');
    fs.forEach(function(f){ f.setAttribute('data-ooo-anim','1'); io.observe(f); });
  }
  var n = 0, t = setInterval(function(){ hook(); if (++n > 40) clearInterval(t); }, 300);
  hook();
})();
