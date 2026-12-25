/* Source comparison and preparation reports. Dates are date-only strings. */
const Preparation48=(()=>{
'use strict';
const S=Study35,norm=s=>String(s??'').trim().replace(/\s+/g,' ').toLowerCase();
function parseCSV(text){
 let rows=[],row=[],cell='',quoted=false;
 text=String(text).replace(/^\uFEFF/,'');
 for(let i=0;i<text.length;i++){
  const c=text[i];
  if(quoted){if(c==='"'&&text[i+1]==='"'){cell+='"';i++}else if(c==='"')quoted=false;else cell+=c}
  else if(c==='"'&&!cell)quoted=true;
  else if(c===','){row.push(cell.trim());cell=''}
  else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cell.trim());if(row.some(Boolean))rows.push(row);row=[];cell=''}
  else cell+=c;
 }
 if(quoted)throw Error('Unclosed quote in CSV.');
 row.push(cell.trim());if(row.some(Boolean))rows.push(row);
 if(rows.length<2)throw Error('CSV needs a header and at least one topic.');
 const head=rows.shift().map(norm),map={code:['code','id','topic code'],subject:['subject'],topic:['topic','title','topic name'],date:['date','start date','study date'],test:['test','test number'],testDate:['test date','batch date']};
 const indexes=Object.fromEntries(Object.entries(map).map(([k,names])=>[k,head.findIndex(h=>names.includes(h))]));
 if(indexes.code<0||indexes.subject<0||indexes.topic<0||indexes.date<0)throw Error('Required columns: code, subject, topic, date.');
 return rows.map((r,i)=>{
  const v=k=>indexes[k]<0?'':String(r[indexes[k]]||'').trim();
  const x={code:v('code'),subject:v('subject'),topic:v('topic'),date:v('date'),test:v('test'),testDate:v('testDate'),line:i+2};
  if(!x.code||!x.subject||!x.topic||!S.valid(x.date))throw Error('Invalid code, subject, topic or ISO date on CSV line '+x.line+'. Use YYYY-MM-DD before the exam.');
  if(x.testDate&&!S.valid(x.testDate))throw Error('Invalid test date on CSV line '+x.line+'.');
  return x;
 });
}
function audit(source,plan){
 const rows=plan?.rows||[],byId=new Map(),sourceIds=new Map();
 for(const r of rows){const k=norm(r.id);if(!byId.has(k))byId.set(k,[]);byId.get(k).push(r)}
 for(const r of source){const k=norm(r.code);if(!sourceIds.has(k))sourceIds.set(k,[]);sourceIds.get(k).push(r)}
 const duplicates=[...sourceIds].filter(([,v])=>v.length>1).map(([,v])=>({code:v[0].code,count:v.length,where:'Source'}))
  .concat([...byId].filter(([,v])=>v.length>1).map(([,v])=>({code:v[0].id,count:v.length,where:'Plan'})));
 const matched=[],missing=[],differences=[];
 for(const x of source){
  const found=byId.get(norm(x.code));
  if(!found){missing.push(x);continue}
  if(found.length!==1||sourceIds.get(norm(x.code)).length!==1)continue;
  const y=found[0],original=PNP35.topics.find(t=>norm(t.id)===norm(x.code)),diff=[];
  if(norm(x.subject)!==norm(y.subject))diff.push('Subject: source '+x.subject+' / plan '+y.subject);
  if(norm(x.topic)!==norm(y.title))diff.push('Topic wording differs; compare manually');
  if(x.date!==y.day)diff.push('D1: source '+x.date+' / plan '+y.day);
  if(x.test&&original&&norm(x.test)!==norm(original.test))diff.push('Test number: source '+x.test+' / built-in '+original.test);
  if(x.testDate&&original&&x.testDate!==original.batch)diff.push('Test date: source '+x.testDate+' / built-in '+original.batch);
  if((x.test||x.testDate)&&!original)diff.push('No built-in test reference for this code');
  const v={source:x,plan:y,diff};matched.push(v);if(diff.length)differences.push(v);
 }
 const exactTopics=(list,where)=>{const map=new Map();for(const r of list){const topic=where==='Source'?r.topic:r.title,key=JSON.stringify([norm(r.subject),norm(topic)]);if(!map.has(key))map.set(key,[]);map.get(key).push(r)}return [...map.values()].filter(v=>v.length>1).map(v=>({where,subject:v[0].subject,topic:where==='Source'?v[0].topic:v[0].title,count:v.length}))};
 const topicDuplicates=[...exactTopics(source,'Source'),...exactTopics(rows,'Plan')];
 const days=new Map();for(const r of rows){if(!days.has(r.day))days.set(r.day,new Set());days.get(r.day).add(r.subject)}
 const crowded=[...days].filter(([,subjects])=>subjects.size>2).map(([date,subjects])=>({date,subjects:[...subjects]}));
 const extra=rows.filter(x=>!sourceIds.has(norm(x.id)));
 return {total:source.length,matched,missing,extra,duplicates,topicDuplicates,crowded,differences,hasPlan:!!plan};
}
function diagnosis(a){
 const rows=a?.rows||[],attempted=rows.filter(q=>q.status==='Correct'||q.status==='Wrong'),wrong=rows.filter(q=>q.status==='Wrong'),skipped=rows.filter(q=>q.status==='Skipped');
 const guessed=q=>['Guess','Guessed','Random','Low'].includes(q.confidence);
 const correctGuess=rows.filter(q=>q.status==='Correct'&&guessed(q)),confidentWrong=wrong.filter(q=>['High','Confident'].includes(q.confidence));
 const topic=new Map();
 for(const q of [...wrong,...skipped,...correctGuess]){const subject=q.subject||'Unclassified',name=q.topic||'Unclassified',k=JSON.stringify([norm(subject),norm(name)]);let x=topic.get(k)||{subject,name,wrong:0,skipped:0,guessed:0};if(q.status==='Wrong')x.wrong++;else if(q.status==='Skipped')x.skipped++;else x.guessed++;topic.set(k,x)}
 return {attempted:attempted.length,wrong:wrong.length,skipped:skipped.length,correctGuess:correctGuess.length,confidentWrong:confidentWrong.length,negative:wrong.length*(Number(a?.marks)||0)*(Number(a?.penalty)||0),topics:[...topic.values()].sort((a,b)=>(b.wrong+b.skipped+b.guessed)-(a.wrong+a.skipped+a.guessed))};
}
function month(data,ym){
 const ts=Dashboard47.tasks(data),attempts=(data.attempts||[]).filter(a=>String(a.date).startsWith(ym));
 const rows=attempts.flatMap(a=>a.rows||[]).filter(q=>q.status==='Correct'||q.status==='Wrong');
 const logs=(data.execution36?.logs||[]).filter(x=>String(x.date).startsWith(ym));
 const n=rows.length+logs.reduce((s,x)=>s+(+x.attempted||0),0),correct=rows.filter(q=>q.status==='Correct').length+logs.reduce((s,x)=>s+(+x.correct||0),0);
 const manual=(data.hours41?.manual||[]).filter(x=>String(x.date).startsWith(ym)).reduce((s,x)=>s+(+x.minutes||0),0);
 const sessions=(data.tools40?.sessions||[]).filter(x=>String(x.date).startsWith(ym)).reduce((s,x)=>s+(+x.seconds||0)/60,0);
 const byTopic=new Map();for(const q of rows){const k=JSON.stringify([q.subject,q.topic]);const v=byTopic.get(k)||{subject:q.subject||'Unclassified',topic:q.topic||'Unclassified',n:0,c:0};v.n++;if(q.status==='Correct')v.c++;byTopic.set(k,v)}
 return {ym,attempts,n,correct,minutes:manual+sessions,scheduled:ts.filter(t=>t.date.startsWith(ym)).length,completed:ts.filter(t=>String(t.done).startsWith(ym)).length,overdueNow:ts.filter(t=>!t.done&&t.date<S.now()).length,weak:[...byTopic.values()].filter(x=>x.n>=3).sort((a,b)=>a.c/a.n-b.c/b.n).slice(0,5)};
}
return {norm,parseCSV,audit,diagnosis,month};
})();
