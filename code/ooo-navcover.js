/* ooo-navcover (2 Dec 2026): opening a work loads a whole new page (ooo-fullnav). So the visitor never sees a white or frozen screen while it loads, the page fades to ivory at once and a thin burgundy bar runs along the top until the work page appears. Removed again if the visitor comes back with the back button. */
(function(){
  var st = document.createElement('style');
  st.textContent = '.ooo-navcover{position:fixed;inset:0;z-index:99998;background:#F3E7D5;opacity:0;transition:opacity .18s ease;pointer-events:none}.ooo-navcover.on{opacity:1;pointer-events:auto}.ooo-navcover i{position:absolute;top:0;right:0;height:3px;width:0;background:#3B172A;transition:width 2.4s cubic-bezier(.1,.7,.2,1)}.ooo-navcover.on i{width:85%}@media (prefers-reduced-motion:reduce){.ooo-navcover,.ooo-navcover i{transition:none}}';
  (document.head || document.documentElement).appendChild(st);
  var cover;
  function show(){ if (!cover) { cover = document.createElement('div'); cover.className = 'ooo-navcover'; cover.innerHTML = '<i></i>'; document.body.appendChild(cover); } void cover.offsetWidth; cover.classList.add('on'); }
  window.addEventListener('click', function(e){
    var a = e.target && e.target.closest && e.target.closest('a[href]'); if (!a) return;
    if (a.target === '_blank' || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
    var u; try { u = new URL(a.href, location.href); } catch (x) { return; }
    if (u.origin !== location.origin || !/\/p\d+\/?$/.test(u.pathname) || u.pathname === location.pathname) return;
    show();
  }, true);
  window.addEventListener('pageshow', function(){ if (cover) cover.classList.remove('on'); });
})();
