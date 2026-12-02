/* ooo-sold: العمل المقتنى. إذا اللوحة ما عادت متاحة (انباعت أو انخفت) تطلع في معرض الأعمال «اقتُني» بدون صورتها، وصفحتها تقول إنها اقتُنيت. */
(function(){
  var st=document.createElement('style');
  st.textContent='#ooo-home figure.ooo-live:not(.ooo-checked) img{visibility:hidden}'+
    '.ooo-sold .ooo-void span{color:#3B172A;font-weight:700;letter-spacing:0}'+
    '.ooo-soldwall{padding-top:0!important}.ooo-sold-empty{margin:8px 0 0;font-size:14px;opacity:.75}.ooo-soldwall.has-sold .ooo-sold-empty{display:none}.ooo-soldwall:not(.has-sold) #ooo-sold-frames{display:none}'+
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
  var SOLD_TH="<span class=\"ooo-th\" role=\"img\" aria-label=\"اقتُني\"><svg viewBox=\"10 -1000 1731 1300\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M312 -150C312 -92 342 -57 404 -43L565 -5C487 53 338 119 220 119C92 119 39 45 39 -61C39 -111 50 -163 61 -207L49 -210C30 -149 10 -71 10 9C10 165 89 232 215 232C351 232 486 154 555 90L579 -13C592 -68 571 -101 516 -115L326 -165C331 -243 458 -286 558 -286L594 -318L567 -395C435 -395 312 -283 312 -150ZM348 406C348 406 348 398 348 397L283 332L223 393L163 332L98 398V406L163 472L223 411L283 472ZM761 0C793 0 810 -17 810 -49V-114C715 -114 709 -151 678 -303C667 -352 637 -395 567 -395L535 -330L558 -286C591 -286 622 -282 645 -276L650 -194C657 -73 663 0 761 0ZM697 -563C697 -563 697 -572 697 -573L630 -640L563 -572V-563L630 -496ZM911 -709 952 -694C919 -654 860 -620 812 -597L815 -586L891 -600C918 -621 945 -653 962 -690L1000 -676L1019 -715L977 -731C996 -803 973 -838 942 -838C919 -838 891 -818 875 -778C863 -748 866 -726 911 -709ZM968 -735 879 -768C889 -791 903 -800 917 -800C942 -800 967 -768 968 -735ZM811 -114C778 -114 762 -97 762 -65V0C833 0 894 -16 943 -44L964 -119C972 -30 1032 0 1106 0C1139 0 1155 -17 1155 -49V-114C1077 -114 1001 -129 1000 -219L999 -289H983L968 -189C965 -169 964 -152 964 -135C928 -126 860 -114 811 -114ZM1063 -453C1063 -453 1063 -461 1063 -462L998 -527L938 -466L878 -527L813 -461V-453L878 -387L938 -448L998 -387ZM1156 -114C1123 -114 1107 -97 1107 -65V0H1171C1295 0 1404 -16 1492 -56L1505 -117C1564 -388 1453 -535 1342 -535C1263 -535 1187 -462 1187 -328C1187 -258 1220 -185 1313 -185C1388 -185 1459 -232 1489 -264C1500 -224 1503 -180 1498 -135C1439 -123 1348 -114 1239 -114ZM1321 -284C1233 -284 1199 -320 1199 -352C1199 -384 1235 -429 1308 -429C1385 -429 1445 -377 1476 -303C1436 -293 1366 -284 1321 -284ZM1464 -699C1464 -699 1464 -707 1464 -708L1399 -773L1339 -712L1279 -773L1214 -707V-699L1279 -633L1339 -694L1399 -633ZM1709 -741H1696L1640 -662L1659 16H1674L1707 -131C1712 -155 1715 -180 1715 -205V-525L1741 -562Z\"/></svg></span>";
  function soldSection(){
    var sec=document.getElementById('sold'); if(sec) return sec;
    var wall=document.querySelector('#ooo-home .ooo-wall'); if(!wall) return null;
    sec=document.createElement('section'); sec.className='ooo-wall ooo-soldwall'; sec.id='sold';
    sec.innerHTML='<div class="ooo-wrap"><div class="ooo-head"><h2>'+SOLD_TH+'</h2><p>أعمال صارت عند أصحابها. ما تنطبع مرة ثانية، وما نعرض صورها.</p></div>'+
      '<div class="ooo-frames" id="ooo-sold-frames"></div></div>';
    wall.parentNode.insertBefore(sec,wall.nextSibling); return sec;
  }
  function home(){
    var sec=soldSection();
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
          var box=document.getElementById('ooo-sold-frames');
          if(box){ box.appendChild(f); if(sec) sec.classList.add('has-sold'); }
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
