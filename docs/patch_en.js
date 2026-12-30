// 30 Dec 2026: installs the English side (code/ooo-en.js) and teaches the older blocks about /en addresses.
window.__oooPatchEn=function(d,layer){
  if(d.includes('/* ooo-en v1')) return {ok:false,why:'already there'};
  const log={}; let o=d;
  const rep=(name,re,to)=>{ let n=0; o=o.replace(re,function(){ n++; return typeof to==='function'?to.apply(null,arguments):to; }); log[name]=n; };
  const HOME="/^\\/((en|ar)\\/?)?$/.test(location.pathname)";
  rep('home !==',/location\.pathname\s*!==?\s*(['"])\/\1/g,'!'+HOME);
  rep('home ===',/location\.pathname\s*===?\s*(['"])\/\1/g,HOME);
  rep('search',/location\.pathname\s*!==?\s*(['"])\/search\1/g,"!/^\\/((en|ar)\\/)?search\\/?$/.test(location.pathname)");
  rep('products page',/\/\^\\\/products\\\/\?\$\//g,"/^\\/((en|ar)\\/)?products\\/?$/");
  rep('replace home',/location\.replace\((['"])\/\1\)/g,"location.replace(/^\\/en(\\/|$)/.test(location.pathname)?'/en':'/')");
  rep('cart pages',/\/\^\\\/\(cart\|checkout\|payment\)\//g,"/^\\/((en|ar)\\/)?(cart|checkout|payment)/");
  rep('add-on names',/\/\^\\s\*إضافة\\s\*·/g,"/^\\s*(?:إضافة|Add-on)\\s*·");
  rep('sold card',/\/نفد\//g,"/نفد|sold out|out of stock/i");
  rep('ruler',/label\(\s*([\w$.]+\.(?:heightCm|widthCm))\s*\+\s*(['"]) سم\2/g,(m,v,q)=>"label("+v+"+(/^\\/en(\\/|$)/.test(location.pathname)?' cm':' سم')");
  rep('cart digits',/function ar\(n\)\s*\{\s*return String\(n\)\.replace/g,"function ar(n) { if(/^\\/en(\\/|$)/.test(location.pathname)) return String(n); return String(n).replace");
  const at=o.indexOf('\n/* ===')>0?o.indexOf('\n/* ==='):o.indexOf('\n\n',o.indexOf('OOO_PIN=function'))+1;
  o=o.slice(0,at)+'\n'+layer.trim()+'\n'+o.slice(at);
  try{ new Function(o); }catch(e){ return {ok:false,why:'syntax '+e.message,log}; }
  return {ok:true,out:o,log,grow:o.length-d.length,at};
};
