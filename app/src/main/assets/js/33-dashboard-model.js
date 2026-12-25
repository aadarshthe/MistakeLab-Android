/* Dashboard calculations. All dates use the study plan's IST date functions. */
const Dashboard47 = (() => {
 'use strict';
 const S=Study35;
 const goal=d=>Number(d.hours41?.goal)>0?Number(d.hours41.goal):660;
 const plan=d=>d.plan35&&Array.isArray(d.plan35.rows)?d.plan35:null;
 const tasks=d=>plan(d)?S.list(plan(d)):[];
 const studyMinutes=(d,date)=>(d.hours41?.manual||[]).filter(x=>x.date===date).reduce((n,x)=>n+(Number(x.minutes)||0),0)+(d.tools40?.sessions||[]).filter(x=>x.date===date).reduce((n,x)=>n+(Number(x.seconds)||0)/60,0);
 const testItems=date=>PNP35.topics.filter(x=>x.batch===date).map(x=>({title:'PNP Test '+x.test+' · '+x.subject,subject:x.subject,test:x.test}));
 const priority=t=>t.stage===1||t.stage===0?1:[2,3,5].includes(t.stage)?2:3;
 const estimated=t=>t.stage===1?150:Number(t.minutes)||0;
 function work(d,date,ts=tasks(d)){
  const due=ts.filter(t=>!t.done&&t.date===date),reviews=due.filter(t=>t.stage>1),fresh=due.filter(t=>t.stage===1),exams=due.filter(t=>t.stage===0),tests=testItems(date);
  const rev=reviews.reduce((n,t)=>n+estimated(t),0),study=fresh.length*150+exams.filter(t=>!/analysis/i.test(t.title)).reduce((n,t)=>n+estimated(t),0)+tests.length*60;
  const analysis=exams.filter(t=>/analysis/i.test(t.title)).reduce((n,t)=>n+estimated(t),0)+tests.length*60;
  const recall=plan(d)&&date>=plan(d).start&&date<S.exam?30:0;
  const total=rev+study+analysis+recall,g=goal(d);
  return {date,due,reviews,fresh,exams,tests,rev,study,analysis,recall,total,buffer:Math.max(0,g-total),over:Math.max(0,total-g),band:total>g?'red':total>g*.7?'amber':'green'};
 }
 const norm=s=>String(s||'').trim().replace(/\s+/g,' ').toLowerCase();
 const identity=(a,b)=>JSON.stringify([norm(a),norm(b)]);
 function topicStats(d,ts=tasks(d)){
  const map=new Map();
  function get(subject,topic){if(!subject||!topic||/^(unclassified|unknown|general)$/i.test(topic))return null;const k=identity(subject,topic);if(!map.has(k))map.set(k,{subject,topic,n:0,credit:0,correct:0,guesses:0,correctGuesses:0,completed:0,scheduled:0,overdue:0});return map.get(k)}
  for(const a of d.attempts||[])for(const q of a.rows||[]){
   if(q.status!=='Correct'&&q.status!=='Wrong')continue;
   const x=get(q.subject,q.topic);if(!x)continue;
   const uncertain=['Guess','Guessed','Random','Low'].includes(q.confidence);
   x.n++;if(uncertain)x.guesses++;
   if(q.status==='Correct'){x.correct++;x.credit+=uncertain ? 0.5 : 1;if(uncertain)x.correctGuesses++}
  }
  for(const r of d.execution36?.logs||[]){
   const x=get(r.subject,r.topic),n=Number(r.attempted)||0,c=Number(r.correct)||0,g=Number(r.guessCorrect)||0;if(!x||!n)continue;
   x.n+=n;x.correct+=c;x.credit+=Math.max(0,c-.5*g);x.guesses+=(Number(r.guessed)||0)+(Number(r.random)||0);x.correctGuesses+=g;
  }
  const now=S.now();
  for(const t of ts.filter(t=>t.id&&t.stage>0&&t.date<=now)){
   const x=get(t.subject,t.title);if(!x)continue;x.scheduled++;if(t.done)x.completed++;else if(t.date<now)x.overdue++;
  }
  return [...map.values()].map(x=>{
   const acc=x.n?100*x.correct/x.n:null,recall=x.n?100*x.credit/x.n:null,completion=x.scheduled?100*x.completed/x.scheduled:null;
   const score=recall!==null&&completion!==null?(recall+completion)/2:recall??completion;
   return {...x,accuracy:acc,recall,completion,score,limited:x.n<3};
  }).filter(x=>x.score!==null).sort((a,b)=>a.score-b.score||b.overdue-a.overdue);
 }
 function weekly(d,now=S.now()){
  const start=S.plus(now,-((S.weekday(now)+6)%7)),end=S.plus(start,6),ts=tasks(d);
  const scheduled=ts.filter(t=>t.date>=start&&t.date<=end),completed=ts.filter(t=>t.done>=start&&t.done<=end);
  const rows=(d.attempts||[]).filter(a=>a.date>=start&&a.date<=end).flatMap(a=>a.rows||[]).filter(q=>q.status==='Correct'||q.status==='Wrong');
  const logs=(d.execution36?.logs||[]).filter(r=>r.date>=start&&r.date<=end);
  const n=rows.length+logs.reduce((s,x)=>s+(Number(x.attempted)||0),0);
  const correct=rows.filter(q=>q.status==='Correct').length+logs.reduce((s,x)=>s+(Number(x.correct)||0),0);
  const uncertain=rows.filter(q=>['Guess','Guessed','Random','Low'].includes(q.confidence));
  const guessN=uncertain.length+logs.reduce((s,x)=>s+(Number(x.guessed)||0)+(Number(x.random)||0),0);
  const guessC=uncertain.filter(q=>q.status==='Correct').length+logs.reduce((s,x)=>s+(Number(x.guessCorrect)||0),0);
  const hours=Array.from({length:7},(_,i)=>studyMinutes(d,S.plus(start,i))).reduce((a,b)=>a+b,0);
  const created=ts.filter(t=>t.original>=start&&t.original<=now&&((!t.done&&t.date<now)||(t.done&&t.done>t.original))).length;
  const cleared=ts.filter(t=>t.done>=start&&t.done<=end&&t.original<t.done).length;
  const next=Array.from({length:7},(_,i)=>S.plus(end,i+1)).filter(x=>work(d,x,ts).over>0);
  return {start,end,scheduled:scheduled.length,completed:completed.length,overdue:ts.filter(t=>!t.done&&t.date<now).length,created,cleared,hours,goal:goal(d)*7,n,correct,guessN,guessC,tests:(d.attempts||[]).filter(a=>a.date>=start&&a.date<=end),weak:topicStats(d,ts).filter(x=>x.n>=3).slice(0,5),next};
 }
 return {goal,plan,tasks,studyMinutes,testItems,priority,estimated,work,norm,identity,topicStats,weekly};
})();
