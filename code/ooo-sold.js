/* ooo-sold: العمل المقتنى. إذا اللوحة ما عادت متاحة (انباعت أو انخفت) تطلع في معرض الأعمال «اقتُني» بدون صورتها، وصفحتها تقول إنها اقتُنيت. */
(function(){
  var st=document.createElement('style');
  st.textContent='#ooo-home figure.ooo-live:not(.ooo-checked) img{visibility:hidden}'+
    '.ooo-sold .ooo-void span{color:#3B172A;font-weight:700;letter-spacing:0}'+
    '.site-header__scope,.site-header__topnav-action{display:none!important}'+
    '.ooo-soldnote{border:1px solid #3B172A;padding:18px 20px;margin:12px 0 20px;color:#2A0F1E}'+
    '.ooo-soldnote strong{display:block;font-size:20px;margin-bottom:6px}.ooo-soldnote p{margin:0;font-size:14px;line-height:1.8}'+
    'body.ooo-is-sold .ooo-cfg,body.ooo-is-sold salla-add-product-button,body.ooo-is-sold .product-gallery,body.ooo-is-sold .ooo-cfg__media,body.ooo-is-sold salla-quick-buy{display:none!important}';
  document.head.appendChild(st);
  function ready(fn){
    if(window.salla&&salla.api&&salla.api.product) return fn();
    var n=0,t=setInterval(function(){ if(window.salla&&salla.api&&salla.api.product){clearInterval(t);fn();} else if(++n>80){clearInterval(t);} },100);
  }
  function check(id){
    return salla.api.product.getDetails(id).then(function(r){
      var d=r&&r.data; return (d && d.is_available!==false && d.status==='sale') ? 'ok' : 'sold';
    },function(e){ return (e&&e.response&&e.response.status===404) ? 'sold' : 'ok'; });
  }
  function home(){
    var figs=document.querySelectorAll('#ooo-home figure.ooo-live');
    setTimeout(function(){ figs.forEach(function(f){ f.classList.add('ooo-checked'); }); },4000);
    figs.forEach(function(f){
      var a=f.querySelector('a.ooo-frame'), m=a&&(a.getAttribute('href')||'').match(/\/p(\d+)/);
      if(!m){ f.classList.add('ooo-checked'); return; }
      check(m[1]).then(function(s){
        if(s==='sold'){
          var no=(f.querySelector('.ooo-hand')||{}).textContent||'', title=(f.querySelector('.ooo-live__title')||{}).textContent||'';
          f.className='ooo-sold';
          f.innerHTML='<div class="ooo-frame"><div class="ooo-mat"><div class="ooo-void"><span>اقتُني</span></div></div></div>'+
            '<figcaption><span class="ltr">work no. <span class="ooo-hand">'+no+'</span></span><span class="ltr">acquired · out of one</span></figcaption>'+
            '<span class="ooo-live__title">'+title+'</span>';
        }
        f.classList.add('ooo-checked');
      });
    });
  }
  function product(){
    var h=document.querySelector('h1'); if(!h||!/work no\./.test(h.textContent)) return;
    var m=location.pathname.match(/\/p(\d+)\/?$/); if(!m) return;
    check(m[1]).then(function(s){
      if(s!=='sold') return;
      document.body.classList.add('ooo-is-sold');
      var note=document.createElement('div'); note.className='ooo-soldnote';
      note.innerHTML='<strong>اقتُني</strong><p>هذا العمل صار عند صاحبه، وما راح ينطبع مرة ثانية.</p>';
      h.parentNode.insertBefore(note,h.nextSibling);
    });
  }
  function start(){
    ready(function(){
      var n=0,t=setInterval(function(){
        if(document.querySelector('#ooo-home figure.ooo-live')){ clearInterval(t); home(); }
        else if(document.querySelector('h1') && /work no\./.test(document.querySelector('h1').textContent)){ clearInterval(t); product(); }
        else if(++n>50){ clearInterval(t); }
      },100);
    });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start); else start();
})();
