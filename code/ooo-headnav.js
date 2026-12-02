/* ooo-headnav: رابطين في الهيدر «معرض الأعمال» و«اقتُني» يودون لأقسامهم في الرئيسية، من أي صفحة. */
(function(){
  var st=document.createElement('style');
  st.textContent='.site-header__mainmenu{display:none!important}'+
    '.ooo-headnav{display:flex;align-items:center;justify-content:center;gap:36px}'+
    '.ooo-headnav a{color:#2A0F1E;font-size:15px;line-height:1;white-space:nowrap;padding:8px 0;border-bottom:1px solid transparent}'+
    '.ooo-headnav a:hover{border-bottom-color:#3B172A}'+
    '#works,#how,#sold{scroll-margin-top:90px}'+
    '@media(max-width:1024px){.ooo-headnav{grid-column:1/-1;order:9;gap:22px;padding:0 0 10px}.ooo-headnav a{font-size:14px;padding:4px 0}}';
  document.head.appendChild(st);
  var LINKS=[['معرض الأعمال','works'],['اقتُني','sold']];
  function isHome(){ return location.pathname==='/'||location.pathname===''; }
  function go(id){ var el=document.getElementById(id); if(el){ el.scrollIntoView({behavior:'smooth',block:'start'}); return true; } return false; }
  function addNav(){
    var menu=document.querySelector('.site-header__mainmenu'); if(!menu) return false;
    if(document.querySelector('.ooo-headnav')) return true;
    var nav=document.createElement('nav'); nav.className='ooo-headnav'; nav.setAttribute('aria-label','أقسام الصفحة الرئيسية');
    LINKS.forEach(function(l){
      var a=document.createElement('a'); a.href='/#'+l[1]; a.textContent=l[0];
      a.setAttribute('data-ooo-sec',l[1]);
      nav.appendChild(a);
    });
    menu.parentNode.insertBefore(nav,menu.nextSibling); return true;
  }
  document.addEventListener('click',function(e){
    var a=e.target&&e.target.closest&&e.target.closest('a[data-ooo-sec]'); if(!a) return;
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.button) return;
    var id=a.getAttribute('data-ooo-sec'); e.preventDefault(); e.stopImmediatePropagation();
    if(isHome()&&go(id)){ history.replaceState(null,'','#'+id); } else { location.assign('/#'+id); }
  },true);
  function addIds(){
    var w=document.querySelector('#ooo-home .ooo-wall'), h=document.querySelector('#ooo-home .ooo-how');
    if(!w||!h) return false; if(!w.id) w.id='works'; if(!h.id) h.id='how'; return true;
  }
  var n=0,t=setInterval(function(){
    var a=addNav(), b=isHome()?addIds():true;
    if(a&&b){ clearInterval(t); var hsh=(location.hash||'').slice(1); if(isHome()&&/^(works|how|sold)$/.test(hsh)){ var k=0,tt=setInterval(function(){ if(go(hsh)||++k>40) clearInterval(tt); },150); } }
    else if(++n>80) clearInterval(t);
  },100);
})();
