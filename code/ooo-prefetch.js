/* ooo-prefetch (2 Dec 2026): work pages open faster: the work links on the home page are fetched ahead when the page is idle, and any work link as soon as a finger/mouse goes down on it. Skipped when the visitor saves data. */
(function(){
  /* Chrome/Edge: prepare a work page fully in the background when the mouse rests on its link or a finger goes down on it (speculation rules, prerender). Salla pages can't be cached, so a plain prefetch isn't reused. */
  try { if (window.HTMLScriptElement && HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules')) { var sr = document.createElement('script'); sr.type = 'speculationrules'; sr.textContent = JSON.stringify({ prerender: [{ where: { href_matches: '/:slug/p:id(\\d+)' }, eagerness: 'moderate' }] }); document.head.appendChild(sr); } } catch (e) {}
})();
(function(){
  var done = {};
  function pf(href){ if (done[href]) return; done[href] = 1; var l = document.createElement('link'); l.rel = 'prefetch'; l.as = 'document'; l.href = href; document.head.appendChild(l); }
  function isWork(a){ try { var u = new URL(a.href, location.href); return u.origin === location.origin && /\/p\d+\/?$/.test(u.pathname) && u.pathname !== location.pathname; } catch (e) { return false; } }
  var c = navigator.connection, save = c && (c.saveData || /2g/.test(c.effectiveType || ''));
  function idle(){ if (save) return; [].forEach.call(document.querySelectorAll('#ooo-home a[href]'), function(a){ if (isWork(a)) pf(a.href); }); }
  document.addEventListener('pointerdown', function(e){ var a = e.target.closest && e.target.closest('a[href]'); if (a && isWork(a)) pf(a.href); }, true);
  var n = 0, t = setInterval(function(){ if (document.querySelector('#ooo-home a.ooo-frame')) { clearInterval(t); setTimeout(idle, 1500); } if (++n > 40) clearInterval(t); }, 300);
})();
