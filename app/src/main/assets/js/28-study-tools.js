(() => {
'use strict';
const S=Study35, dlg=document.createElement('dialog');
dlg.id='study-tools-dialog';document.body.append(dlg);
const get=()=>data.tools40||{ratings:[],extra:[],sessions:[]};
const plan=()=>data.plan35&&Array.isArray(data.plan35.rows)?data.plan35:null;
const tasks=()=>plan()?S.list(plan()):[];
const esc40=esc, now=()=>S.now();
const label=d=>new Date(d+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'});
const button=(action,text,key='')=>`<button type="button" class="alt" data-t40="${action}" data-key="${esc40(key)}">${esc40(text)}</button>`;
const duration=sec=>Math.floor(sec/60)+':'+String(Math.floor(sec%60)).padStart(2,'0');
const ratingNames=['Easy','Moderate','Hard','Forgot'];
let timer=null,interval=null;
function extras(){return get().extra.filter(t=>!t.done)}
function due(){return [...tasks().filter(t=>t.date===now()&&!t.done),...extras().filter(t=>t.date<=now())]}
function weak(){
 const scores=new Map();
 for(const a of data.attempts||[])for(const q of a.rows||[]){
  if(q.status==='Skipped')continue;
  const k=JSON.stringify([q.subject,q.topic]),v=scores.get(k)||{subject:q.subject,topic:q.topic,n:0,c:0};
  v.n++;v.c+=q.status==='Correct'&&!['Guess','Low','Random'].includes(q.confidence)?1:0;scores.set(k,v);
 }
 return [...scores.values()].sort((a,b)=>a.c/a.n-b.c/b.n);
}
async function update(s){const old=data.tools40;data.tools40=s;try{await save()}catch(e){data.tools40=old;throw e}}
function modal(html){dlg.innerHTML=html+'<div class="st-actions"><button type="button" class="alt" data-t40="close">Close</button></div>';if(!dlg.open)dlg.showModal()}
function stop(){clearInterval(interval);interval=null}
function start(topic,key='',quick=false){
 stop();timer={topic,key,started:Date.now(),limit:quick?900:0};
 modal(`<div class="st-kicker">${quick?'Quick revision':'Study session'}</div><h2>${esc40(topic)}</h2>
 <div class="st-clock" id="st-clock">0:00</div><p>${quick?'15-minute recall session':'Read, close your notes, then recall the key points.'}</p>
 <label class="st-check"><input type="checkbox"> Recall without notes</label><label class="st-check"><input type="checkbox"> Check facts and examples</label><label class="st-check"><input type="checkbox"> Review mistakes or PYQs</label>
 ${key?'<label class="st-check"><input type="checkbox" id="st-complete"> Mark this checkpoint complete</label>':''}
 <h3>How well did you remember?</h3><div class="st-actions">${ratingNames.map(r=>button('rate',r,r)).join('')}</div><p>Hard or Forgot adds a recall for tomorrow. Your original schedule stays in place.</p>`);
 interval=setInterval(()=>{if(!timer)return;const sec=Math.floor((Date.now()-timer.started)/1000),clock=document.getElementById('st-clock');if(clock)clock.textContent=duration(timer.limit?Math.max(0,timer.limit-sec):sec);if(timer.limit&&sec>=timer.limit)stop()},250);
}
async function rate(r){
 if(!timer)return;
 const s=structuredClone(get()),session=timer,sec=Math.max(0,Math.floor((Date.now()-session.started)/1000));
 s.ratings.push({date:now(),topic:session.topic,key:session.key,rating:r});
 s.sessions.push({date:now(),topic:session.topic,seconds:sec});
 if(['Hard','Forgot'].includes(r)&&S.valid(S.plus(now(),1))){
  const date=S.plus(now(),1);
  if(!s.extra.some(x=>!x.done&&x.topic===session.topic&&x.date===date))s.extra.push({id:uid(),topic:session.topic,date,done:false});
 }
 const complete=document.getElementById('st-complete')?.checked;
 const oldPlan=data.plan35;
 if(complete&&session.key){
  const extra=s.extra.find(x=>x.id===session.key);
  if(extra)extra.done=true;
  else if(oldPlan&&S.list(oldPlan).some(t=>t.key===session.key)){
   data.plan35=structuredClone(oldPlan);data.plan35.done[session.key]=now();
  }
 }
 try{await update(s)}catch(err){data.plan35=oldPlan;throw err}
 stop();timer=null;modal(`<h2>Recall saved</h2><p>${esc40(session.topic)} · ${esc40(r)}</p><p>${['Hard','Forgot'].includes(r)?'An extra recall is scheduled for tomorrow when within the plan.':'Your existing revision dates are preserved.'}</p>`);
}
function weekly(){
 const monday=S.plus(now(),-((S.weekday(now())+6)%7)),s=get();
 const weeks=Array.from({length:6},(_,i)=>{
  const start=S.plus(monday,-7*(5-i)),end=S.plus(start,6);
  const rows=(data.attempts||[]).filter(a=>a.date>=start&&a.date<=end).flatMap(a=>a.rows||[]).filter(q=>q.status!=='Skipped');
  const logs=(data.execution36?.logs||[]).filter(r=>r.date>=start&&r.date<=end);
  const n=rows.length+logs.reduce((a,r)=>a+r.attempted,0),c=rows.filter(q=>q.status==='Correct').length+logs.reduce((a,r)=>a+r.correct,0);
  const guesses=rows.filter(q=>['Guess','Low','Random'].includes(q.confidence)).length+logs.reduce((a,r)=>a+(r.guessCorrect||0),0);
  return {start,n,c,guesses,p:n?Math.round(c/n*100):null};
 });
 modal(`<div class="st-kicker">Weekly review</div><h2>Retention over time</h2><p>Accuracy includes correct guesses. Recorded guesses appear alongside each week.</p>
 <div class="st-chart">${weeks.map(w=>`<div><b>${w.p===null?'—':w.p+'%'}</b><i style="height:${Math.max(2,w.p||0)}px"></i><small>${label(w.start)}</small><small>${w.guesses} guesses</small></div>`).join('')}</div>
 <p>For a better retention check, review correct guesses and compare your closed-book recall ratings.</p>`);
}
function suggestion(){
 const pending=tasks().filter(t=>!t.done&&t.date<now()&&t.stage>1);
 const list=pending.slice(0,30).map(t=>{
  const date=Array.from({length:14},(_,i)=>S.plus(now(),i+1)).find(d=>{
   if(!S.valid(d))return false;
   const day=S.dayPlan(plan(),d),estimate=day.items.filter(x=>x.stage>1||!x.stage).reduce((n,x)=>n+x.minutes,0)+day.items.filter(x=>x.stage===1).length*150+30;
   return estimate+t.minutes<=600&&S.total(day.reviews)+t.minutes<=120;
  });
  return `<article class="st-row"><b>${esc40(t.title)}</b><small>D${t.stage} · ${label(t.date)}</small>${date?button('recover','Move to '+label(date),t.key+'|'+date):'<small>No light review slot found</small>'}</article>`;
 }).join('');
 modal(`<h2>Backlog recovery</h2><p>Suggestions use a ten-hour estimated daily limit and up to two hours of reviews. Check your actual available time before accepting.</p>${list||'<p>No overdue reviews.</p>'}`);
}
function quick(){
 const w=weak().slice(0,5),p=due().filter(t=>t.stage>1);
 modal(`<h2>Quick revision</h2><p>Choose a 15-minute recall session.</p><h3>Due reviews</h3>
 ${p.slice(0,8).map(t=>`<article class="st-row"><b>${esc40(t.title)}</b>${button('quickTopic','Start',t.title)}</article>`).join('')||'<p>No due reviews.</p>'}
 <h3>Weak topics</h3>${w.map(t=>`<article class="st-row"><b>${esc40(t.topic)}</b><small>${esc40(t.subject)}</small>${button('quickTopic','Start',t.topic)}</article>`).join('')||'<p>Record test results to identify weak topics.</p>'}`);
}
function drawCard(){
 const host=$('dashboard');if(!host)return;
 $('study-tools-card')?.remove();
 const list=due(),p=plan(),dayTasks=p?S.dayPlan(p,now()).items:[],completed=dayTasks.filter(t=>t.done).length;
 const percent=dayTasks.length?Math.round(completed/dayTasks.length*100):0;
 const tomorrow=S.plus(now(),1),next=p?S.dayPlan(p,tomorrow).items:[];
 const card=document.createElement('section');card.id='study-tools-card';card.className='st-card';
 card.innerHTML=`<div class="st-ring" style="--progress:${percent}%"><span>${percent}%</span></div>
 <div class="st-summary"><div class="st-kicker">Study tools</div><h3>Daily study session</h3><p>${completed} of ${dayTasks.length} planned items complete · ${list.length} reviews due</p>
 <div class="st-actions">${button('choose','Start study')}${button('quick','Quick revision')}${button('backlog','Recover backlog')}${button('weekly','Weekly retention')}</div>
 ${extras().filter(t=>t.date<=now()).map(t=>`<div class="st-row"><b>Extra recall · ${esc40(t.topic)}</b>${button('start','Study',t.id)}${button('extraDone','Complete',t.id)}</div>`).join('')}
 <details><summary>Tomorrow’s preview · ${label(tomorrow)}</summary><p>${next.length?'Planned time '+(S.total(next)/60).toFixed(1)+'h':'No plan yet'}</p>${next.map(t=>`<p>${esc40(t.subject)} · ${esc40(t.title)} ${t.stage?'· D'+t.stage:''}</p>`).join('')}
 ${extras().filter(t=>t.date===tomorrow).map(t=>`<p>Extra recall · ${esc40(t.topic)}</p>`).join('')}</details></div>`;
 const anchor=host.querySelector('#ex-launch')||host.querySelector('#dp-launch')||host.querySelector('#ml28-quote');
 if(anchor)anchor.after(card);else host.append(card);
}
function choose(){
 const p=plan(),items=p?S.dayPlan(p,now()).items.filter(t=>t.stage===1&&!t.done):[];
 const all=[...items,...due().filter(t=>t.stage>1)];
 modal(`<h2>Start study</h2><p>Select a topic or enter your own.</p>
 <form id="st-start-form"><label>Topic<input name="topic" required maxlength="300" placeholder="Enter a topic"></label><button>Start timer</button></form>
 <div>${all.slice(0,20).map(t=>`<article class="st-row"><b>${esc40(t.title||t.topic)}</b>${button('start','Start',t.key||t.id)}</article>`).join('')}</div>`);
 dlg.querySelector('form').onsubmit=e=>{e.preventDefault();start(new FormData(e.target).get('topic'))};
}
document.addEventListener('click',async ev=>{
 const b=ev.target.closest('[data-t40]');if(!b)return;
 const a=b.dataset.t40,k=b.dataset.key;
 try{
 if(a==='close'){stop();timer=null;dlg.close()}
 if(a==='choose')choose();
 if(a==='quick')quick();
 if(a==='backlog')suggestion();
 if(a==='weekly')weekly();
 if(a==='quickTopic')start(k,'',true);
 if(a==='extraDone'){
  const s=structuredClone(get()),item=s.extra.find(x=>x.id===k);
  if(item){item.done=true;await update(s)}return;
 }
 if(a==='start'){const t=[...tasks(),...extras()].find(t=>t.key===k||t.id===k);if(t)start(t.title||t.topic,k)}
 if(a==='rate')await rate(k);
 if(a==='recover'){
  const [key,date]=k.split('|'),p=plan();if(!p||!S.valid(date))return;
  const next=structuredClone(p);next.retry[key]=date;data.plan35=next;await save();suggestion();
 }
 }catch(err){alert('Could not save study update. '+err.message)}
});
dlg.addEventListener('close',()=>{stop();timer=null});
const old=render;
render=function(...args){const out=old.apply(this,args);if(tab==='dashboard')drawCard();return out};
})();
