// For 20:00 on 22 Dec, theme JS editor (version 142575563): adds work 012 the same way as patch011.
window.__oooPatch012 = function(d){
  const once=(s)=>d.split(s).length-1===1;
  const OLD='1cc11d143cac6f782104e5511ed29af74a911569', NEW='2278fb6c09ced8b9da1966cd44c390d915abd9b3';
  const L10="{no:'011', id:2127103034, title:'Grey Hours'}", F10="'2127103034': '2026-12-19'", FR="frame('011')";
  const IMG='https://cdn.salla.sa/jgZNzz/c540c9fc-327a-4c1c-9cdc-aadbceea81a3-1000x666.66666666667-0OKZVd16aqENIE2xBN23QIvWYiDIrbGBcEIm9Nhw.jpg';
  const PH='https://cdn.jsdelivr.net/gh/majedr9r-prog/outofone-images@'+NEW+'/w012/web/012_main_1500x1000.jpg';
  if(![L10,F10,FR,"'011': {",'"011":"'].every(once)) return {ok:false,why:'not unique'};
  if(d.includes("'012'")||d.includes('"012"')) return {ok:false,why:'012 already there'};
  const k=d.indexOf("'011': {"), e=d.indexOf('}',k), entry=d.slice(k,e+1);
  const imgs=entry.match(/https:\/\/cdn\.salla\.sa\/[^'"\s]+/g)||[]; if(imgs.length!==1) return {ok:false,why:'img'};
  const ne=entry.replace("'011': {","'012': {").replace('/grey-hours/p2127103034','/darb/p1584121759').replace("'Grey Hours'","'درب'").replace(imgs[0],IMG);
  const base='outofone-images@'+OLD+'/', hits=d.split(OLD).length-1, at=[...Array(hits).keys()].reduce((a,_)=>{a.push(d.indexOf(OLD,(a[a.length-1]??-1)+1));return a;},[]).filter(i=>d.slice(i+OLD.length,i+OLD.length+5)!=='/w011'); if(at.length!==1) return {ok:false,why:'pin '+at.length+'/'+hits};
  let o=(d.slice(0,at[0])+NEW+d.slice(at[0]+OLD.length)).replace(L10,L10+",\n    {no:'012', id:1584121759, title:'درب'}").replace(F10,F10+", '1584121759': '2026-12-22'").replace(FR,FR+"+frame('012')");
  o=o.replace(entry, entry+",\n    "+ne);
  const r=o.indexOf('"011":"'), q=o.indexOf('"',r+7); o=o.slice(0,q+1)+',"012":"'+PH+'"'+o.slice(q+1);
  try{ new Function(o); }catch(err){ return {ok:false,why:'syntax '+err.message}; }
  return {ok:true, out:o, grow:o.length-d.length};
};
