/* ooo-sold: الأعمال المقتناة. أي عمل ما عاد متاح (انباع أو انخفى) ينشال من معرض الأعمال، ويطلع في صفحة «اقتُني» برقمه واسمه بدون صورته، وصفحته تقول «اقتُني». رابط «اقتُني» في الهيدر يطلع بس إذا فيه عمل مقتنى.
   مع كل عمل جديد ينزل: أضفه في WORKS_LIST تحت (رقمه، رقم المنتج في سلة، اسمه). */
(function(){
  var WORKS_LIST=[
    {no:'001', id:201813095, title:'بين النخيل، مملكة'},
    {no:'002', id:1127003578, title:'El Carreró'},
    {no:'003', id:1709533476, title:'Tariff & Dale'},
    {no:'004', id:2001191121, title:'Deux Ciels'},
    {no:'005', id:364866679, title:'Luz de Escalera'},
    {no:'006', id:1162633718, title:'Le Ciel en cerise'},
    {no:'007', id:1884429426, title:'دفء'},
    {no:'008', id:1976216815, title:'Off the Lead'},
    {no:'009', id:1529277479, title:'Who am I'},
    {no:'010', id:1935747667, title:'آثار رحمة'}
  ];
  var SOLD_PAGE='/acquired/page-1999295694';
  var st=document.createElement('style');
  st.textContent='#ooo-home figure.ooo-live:not(.ooo-checked) img{visibility:hidden}'+
    '.site-header__scope,.site-header__topnav-action{display:none!important}'+
    '.s-verified-review-container{display:none!important}'+
    '.ooo-acq{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:28px;margin-top:28px}'+
    '.ooo-acq figure{margin:0}.ooo-acq__frame{border:6px solid #2A0F1E;padding:22px;background:#F3E7D5}'+
    '.ooo-acq__mat{aspect-ratio:4/5;border:1px dashed rgba(42,15,30,.35);display:flex;align-items:center;justify-content:center;color:#3B172A;font-weight:700;font-size:18px}'+
    '.ooo-acq figcaption{display:flex;justify-content:space-between;margin-top:10px;font-size:12px;direction:ltr;color:#2A0F1E}'+
    '.ooo-acq__title{display:block;margin-top:4px;font-size:15px;color:#2A0F1E}'+
    '.ooo-soldnote{border:1px solid #3B172A;padding:18px 20px;margin:12px 0 20px;color:#2A0F1E}'+
    '.ooo-soldnote strong{display:block;font-size:20px;margin-bottom:6px}.ooo-soldnote p{margin:0;font-size:14px;line-height:1.8}'+
    'body.ooo-is-sold .ooo-cfg,body.ooo-is-sold salla-add-product-button,body.ooo-is-sold .product-gallery,body.ooo-is-sold .ooo-cfg__media,body.ooo-is-sold salla-quick-buy{display:none!important}';
  document.head.appendChild(st);
  function ready(fn){
    if(window.salla&&salla.api&&salla.api.product) return fn();
    var n=0,t=setInterval(function(){ if(window.salla&&salla.api&&salla.api.product){clearInterval(t);fn();} else if(++n>80){clearInterval(t);} },100);
  }
  function check(id){
    var k='ooo_st_'+id, c=null; try{ c=JSON.parse(sessionStorage.getItem(k)||'null'); }catch(e){}
    if(c && Date.now()-c.t<600000) return Promise.resolve(c.s);
    return salla.api.product.getDetails(id).then(function(r){
      var d=r&&r.data; return (d && d.is_available!==false && d.status==='sale') ? 'ok' : 'sold';
    },function(e){ return (e&&e.response&&e.response.status===404) ? 'sold' : 'ok'; }).then(function(s){
      try{ sessionStorage.setItem(k, JSON.stringify({s:s,t:Date.now()})); }catch(e){} return s;
    });
  }
  function soldList(){
    return Promise.all(WORKS_LIST.map(function(w){ return check(w.id).then(function(s){ return s==='sold'?w:null; }); }))
      .then(function(a){ return a.filter(Boolean); });
  }
  function esc(s){ var d=document.createElement('div'); d.textContent=s; return d.innerHTML; }
  function home(sold){
    var ids={}; sold.forEach(function(w){ ids[w.id]=1; });
    document.querySelectorAll('#ooo-home figure.ooo-live').forEach(function(f){
      var a=f.querySelector('a.ooo-frame'), m=a&&(a.getAttribute('href')||'').match(/\/p(\d+)/);
      if(m && ids[m[1]]) f.parentNode.removeChild(f); else f.classList.add('ooo-checked');
    });
  }
  function soldPage(sold){
    if(location.pathname.indexOf(SOLD_PAGE.split('/').pop())<0) return;
    var h=document.querySelector('h1'); if(!h||!sold.length||document.querySelector('.ooo-acq')) return;
    var box=h.parentNode, grid=document.createElement('div'); grid.className='ooo-acq';
    sold.forEach(function(w){
      var f=document.createElement('figure');
      f.innerHTML='<div class="ooo-acq__frame"><div class="ooo-acq__mat">اقتُني</div></div>'+
        '<figcaption><span>work no. '+esc(w.no)+'</span><span>acquired · out of one</span></figcaption>'+
        '<span class="ooo-acq__title">'+esc(w.title)+'</span>';
      grid.appendChild(f);
    });
    box.appendChild(grid);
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
      soldList().then(function(sold){
        if(sold.length) document.body.classList.add('ooo-has-sold');
        var n=0,t=setInterval(function(){
          var done=false;
          if(document.querySelector('#ooo-home figure.ooo-live')){ home(sold); done=true; }
          else if(document.querySelector('h1')){ product(); var r=0,rt=setInterval(function(){ soldPage(sold); if(++r>20) clearInterval(rt); },300); done=true; }
          if(done||++n>50) clearInterval(t);
        },100);
      });
      setTimeout(function(){ document.querySelectorAll('#ooo-home figure.ooo-live').forEach(function(f){ f.classList.add('ooo-checked'); }); },4000);
    });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start); else start();
})();
