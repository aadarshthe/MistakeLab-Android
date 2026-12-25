/* Build subject series from the same completed-attempt data used by the charts. */
const SubjectTrend49=(()=>{
'use strict';
const colours=['#b34779','#286bb2','#168167','#ad6021','#6c55b5','#be4250','#337c93','#8a633b','#a747ae','#4c812f','#ba752e','#5674a9','#77706a','#aa426a','#2d8a85','#735e97'];
const defaults=['Polity','Economy','History','Geography','Environment','Science & Technology','Art & Culture','Current Affairs','CSAT','Other','Unclassified'];
const valid=q=>['Correct','Wrong','Skipped'].includes(q.status);
const subject=q=>hierarchy(q).subject;
function colorMap(attempts){
 const names=[...new Set((attempts||[]).flatMap(a=>(a.rows||[]).filter(valid).map(subject)))].sort((a,b)=>a.localeCompare(b));
 const map=Object.create(null);const used=new Set();
 for(const n of names){const i=defaults.indexOf(n);if(i>=0){map[n]=colours[i];used.add(i)}}
 const free=colours.map((_,i)=>i).filter(i=>!used.has(i));let extra=0;
 for(const n of names)if(!Object.hasOwn(map,n)){const index=free.shift();map[n]=index===undefined?`hsl(${(extra++*137.508)%360} 62% 39%)`:colours[index]}
 return map;
}
function series(attempts,chosen='All subjects'){
 const all=(attempts||[]).map((a,order)=>({a,order})).sort((x,y)=>String(x.a.date||'').localeCompare(String(y.a.date||''))||x.order-y.order);
 const filtered=all.filter(({a})=>(a.rows||[]).some(q=>valid(q)&&(chosen==='All subjects'||subject(q)===chosen))).slice(-15);
 const labels=filtered.map(({a})=>({name:a.name||'Test',date:a.date||''}));
 const names=[...new Set(filtered.flatMap(({a})=>(a.rows||[]).filter(q=>valid(q)&&(chosen==='All subjects'||subject(q)===chosen)).map(subject)))].sort((a,b)=>a.localeCompare(b));
 const colors=colorMap(attempts);
 return {labels,lines:names.map(name=>({name,color:colors[name],points:filtered.flatMap(({a},i)=>{
  const rows=(a.rows||[]).filter(q=>valid(q)&&subject(q)===name);
  return rows.length?[{index:i,correct:rows.filter(q=>q.status==='Correct').length,n:rows.length,p:100*rows.filter(q=>q.status==='Correct').length/rows.length}]:[];
 })}))};
}
return {series,colorMap};
})();
