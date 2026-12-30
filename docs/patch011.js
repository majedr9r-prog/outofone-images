// Applied at 21:00 on 19 Dec in the theme JS editor (version 142575563): adds work 011 to mockBase pin, home WORKS + frame, ooo-sold WORKS_LIST, ooo-schema FROM, ooo-room photos.
window.__oooPatch011 = function(d){
  const once=(s)=>d.split(s).length-1===1;
  const OLD='98558e5998f36f90b9dc95f8f3840db1d7f825c0', NEW='1cc11d143cac6f782104e5511ed29af74a911569';
  const L10="{no:'010', id:1935747667, title:'آثار رحمة'}", F10="'1935747667': '2026-12-17'", FR="frame('010')";
  const IMG='https://cdn.salla.sa/jgZNzz/999cae92-b9a7-4caa-a1b2-8d7ec7b4a2b7-1000x667.1875-VZfeNEya67nTLradjtNZUtSrcnJF9rC4YJqgF42B.jpg';
  const PH='https://cdn.jsdelivr.net/gh/majedr9r-prog/outofone-images@'+NEW+'/w011/web/011_main_1280x854.jpg';
  if(![OLD,L10,F10,FR,"'010': {",'"010":"'].every(once)) return {ok:false,why:'not unique'};
  if(d.includes("'011'")||d.includes('"011"')) return {ok:false,why:'011 already there'};
  const k=d.indexOf("'010': {"), e=d.indexOf('}',k), entry=d.slice(k,e+1);
  const imgs=entry.match(/https:\/\/cdn\.salla\.sa\/[^'"\s]+/g)||[]; if(imgs.length!==1) return {ok:false,why:'img'};
  const ne=entry.replace("'010': {","'011': {").replace('/athar-rahma/p1935747667','/grey-hours/p2127103034').replace("'آثار رحمة'","'Grey Hours'").replace(imgs[0],IMG);
  let o=d.replace(OLD,NEW).replace(L10,L10+",\n    {no:'011', id:2127103034, title:'Grey Hours'}").replace(F10,F10+", '2127103034': '2026-12-19'").replace(FR,FR+"+frame('011')");
  o=o.replace(entry, entry+",\n    "+ne);
  const r=o.indexOf('"010":"'), q=o.indexOf('"',r+7); o=o.slice(0,q+1)+',"011":"'+PH+'"'+o.slice(q+1);
  try{ new Function(o); }catch(err){ return {ok:false,why:'syntax '+err.message}; }
  return {ok:true, out:o, grow:o.length-d.length};
};
