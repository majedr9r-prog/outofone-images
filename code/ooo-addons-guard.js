/* ooo-addons-guard: صفحات منتجات الإضافات (المقاس والبرواز، المات، الورق، القزاز) تتحول للرئيسية وما تطلع في قوقل ولا في البحث. الإضافة للسلة من صفحة اللوحة تشتغل عادي. */
(function(){
  var IDS=['1865887862','587206932','136241476','1441101747'];
  var p=location.pathname, m=p.match(/\/p(\d+)\/?$/);
  if(m && IDS.indexOf(m[1])>-1){
    var t=document.createElement('meta'); t.name='robots'; t.content='noindex, nofollow'; document.head.appendChild(t);
    location.replace('/'); return;
  }
  if(/^\/(cart|checkout|payment)/.test(p)) return;
  var queued=false;
  function hide(){
    queued=false;
    IDS.forEach(function(id){
      document.querySelectorAll('a[href*="/p'+id+'"]').forEach(function(a){
        var c=a.closest('custom-salla-product-card,salla-product-card,.s-product-card-entry,.product-entry');
        if(c && !c.dataset.oooHidden){ c.style.display='none'; c.dataset.oooHidden='1'; }
      });
    });
  }
  hide();
  new MutationObserver(function(){ if(!queued){ queued=true; requestAnimationFrame(hide); } })
    .observe(document.documentElement,{childList:true,subtree:true});
})();
