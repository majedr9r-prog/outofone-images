// Work 015, theme JS editor (version 142575563): same additions as patch014, pictures pinned in OOO_PINS.
window.__oooPatch015 = function(d, date){
  const once=(s)=>d.split(s).length-1===1;
  const PIN='95c67654a69135905cb24e8bafccb9db0bbe680b', P14='"014":"0d777ee963bddf765fd0447a7b8e7a449ec15f58"';
  const L="{no:'014', id:486048641, title:'Bajo el techo de Gaudí'}", F="'486048641': '2026-12-29'", FR="frame('014')", K="'014': {", PH14='"014":"https://cdn.jsdelivr.net/';
  const IMG='https://cdn.salla.sa/jgZNzz/93047e4a-a80d-4a17-97e8-b7b9a5ebf892-666.66666666667x1000-NeWDDtHMnDgrJK2qbrfiaVYecl9DqvW6OavNgdho.jpg';
  const PH='https://cdn.jsdelivr.net/gh/majedr9r-prog/outofone-images@'+PIN+'/w015/web/015_main_1000x1500.jpg';
  const bad=[P14,L,F,FR,K,PH14].map((s,i)=>once(s)?0:i+1).filter(Boolean); if(bad.length) return {ok:false,why:'not unique '+bad};
  if(d.includes("'015'")||d.includes('"015"')) return {ok:false,why:'015 already there'};
  const k=d.indexOf(K), entry=d.slice(k,d.indexOf('}',k)+1);
  const imgs=entry.match(/https:\/\/cdn\.salla\.sa\/[^'"\s]+/g)||[]; if(imgs.length!==1) return {ok:false,why:'img'};
  const ne=entry.replace(K,"'015': {").replace('/bajo-el-techo-de-gaudi/p486048641','/yarali-gokyuzu/p252117929').replace("'Bajo el techo de Gaudí'","'Yaralı Gökyüzü'").replace(imgs[0],IMG);
  if(!ne.includes('p252117929')||!ne.includes('Yaralı')||ne.includes('486048641')) return {ok:false,why:'entry'};
  let o=d.replace(P14,P14+',"015":"'+PIN+'"').replace(L,L+",\n    {no:'015', id:252117929, title:'Yaralı Gökyüzü'}").replace(F,F+", '252117929': '"+date+"'").replace(FR,FR+"+frame('015')").replace(entry,entry+",\n    "+ne);
  const r=o.indexOf(PH14), q=o.indexOf('"',r+7); o=o.slice(0,q+1)+',"015":"'+PH+'"'+o.slice(q+1);
  try{ new Function(o); }catch(err){ return {ok:false,why:'syntax '+err.message}; }
  return {ok:true, out:o, grow:o.length-d.length};
};
