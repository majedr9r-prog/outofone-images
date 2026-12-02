/* ooo-footlinks: روابط الصفحات (هذا إحنا!، السياسات) تحت بس. نشيل الشريط العلوي ونعرضها في «روابط مهمة» أسفل الموقع. القائمة تجي من سلة، فأي صفحة جديدة تنضاف لحالها. */
(function(){
  var st=document.createElement('style');
  st.textContent='.site-header__topnav{display:none!important}.ooo-footlinks{display:flex;flex-direction:column;gap:12px}.ooo-footlinks a{color:inherit;font-size:14px;line-height:1.6}.ooo-footlinks a:hover{text-decoration:underline}';
  document.head.appendChild(st);
  function render(items){
    var box=document.querySelector('.store-footer__links'); if(!box) return false;
    if(box.querySelector('.ooo-footlinks')) return true;
    var holder=box.children[1]; if(holder) holder.style.display='none';
    var nav=document.createElement('nav'); nav.className='ooo-footlinks';
    (items||[]).forEach(function(it){ var a=document.createElement('a'); a.href=it.url; a.textContent=it.title; nav.appendChild(a); });
    box.appendChild(nav); return true;
  }
  function go(){
    salla.api.request('menus/footer').then(function(r){
      var n=0,t=setInterval(function(){ if(render(r&&r.data)||++n>50) clearInterval(t); },100);
    });
  }
  var n=0,t=setInterval(function(){ if(window.salla&&salla.api&&salla.api.request){ clearInterval(t); go(); } else if(++n>80) clearInterval(t); },100);
})();
