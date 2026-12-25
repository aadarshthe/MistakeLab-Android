(() => {
'use strict';
const M=Dashboard47,S=Study35;
const dlg=document.createElement('dialog');dlg.id='d47-dialog';document.body.append(dlg);
let view='today',selected=S.now(),pendingSunday=false;
const label=d=>new Date(d+'T12:00:00Z').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'});
const short=d=>new Date(d+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'});
const hrs=n=>{n=Math.round(n);return Math.floor(n/60)+'h '+String(n%60).padStart(2,'0')+'m'};
const button=(action,text,key='')=>`<button type="button" class="alt" data-d47="${action}" data-key="${esc(key)}">${esc(text)}</button>`;
const progress=x=>x===null?'—':Math.round(x)+'%';
const stage=t=>t.stage?'D'+t.stage:'Test';
function status(t){return t.done?'Completed':data.execution36?.statuses?.[t.key]==='Partial'?'Partial':t.date<S.now()?'Overdue':t.date!==t.original?'Rescheduled':'Pending'}
function taskList(which){
 const today=S.now(),yesterday=S.plus(today,-1),tomorrow=S.plus(today,1);
 return M.tasks(data).filter(t=>which==='yesterday'?t.date===yesterday&&!t.done:which==='tomorrow'?t.date===tomorrow: t.date===today).sort((a,b)=>M.priority(a)-M.priority(b)||a.date.localeCompare(b.date));
}
function taskRow(t){
 return `<div class="d47-row"><div><small>P${M.priority(t)} · ${esc(t.subject)} · ${stage(t)} · ${esc(status(t))}</small><strong>${esc(t.title)}</strong><small>${hrs(M.estimated(t))} estimated</small></div>
 <div class="d47-actions">${!t.done?button('study','Start',t.key):''}${t.stage>0?'<button type="button" class="alt" data-p48="checkpoint" data-key="'+esc(t.key)+'">Revision activity</button>':''}${button('tick',t.done?'Undo':'Complete',t.key)}</div></div>`;
}
function nextTask(ts){
 return ts.filter(t=>!t.done&&t.date<=S.now()).sort((a,b)=>{
  const lateA=a.date<S.now()?0:1,lateB=b.date<S.now()?0:1;
  return lateA-lateB||M.priority(a)-M.priority(b)||a.date.localeCompare(b.date);
 })[0];
}
function nextAction(ts,w){
 const t=nextTask(ts),overdue=t&&t.date<S.now();
 if(t&&(overdue||M.priority(t)===1||!w.tests.length))return `<span class="d47-eyebrow">${overdue?'OVERDUE · ':''}PRIORITY ${M.priority(t)} · ${esc(t.subject)} · ${stage(t)}</span><h3>${esc(t.title)}</h3><p>${esc(S.steps[t.stage]?.[0]||'Timed practice and analysis')} · ${hrs(M.estimated(t))} estimated</p> ${t.stage>0?'<button type="button" class="alt" data-p48="checkpoint" data-key="'+esc(t.key)+'">Revision activity</button>':''} ${button('study','Start timer →',t.key)}`;
 if(w.tests.length)return `<span class="d47-eyebrow">SCHEDULED TEST</span><h3>${esc(w.tests[0].title)}</h3><p>Open your test library to select the corresponding paper.</p>${button('test','Open test library →')}`;
 return `<h3>${M.plan(data)?'No pending tasks due':'Set up your revision plan'}</h3><p>${M.plan(data)?'Check tomorrow or add a new topic.':'Add topics to calculate your next study action.'}</p>${button('plan',M.plan(data)?'Open planner':'Set up plan')}`;
}
function draw(){
 const host=$('dashboard');if(!host)return;
 for(const id of ['d47-next','d47-daily','d47-insights'])$(id)?.remove();
 const now=S.now(),ts=M.tasks(data),w=M.work(data,now,ts),target=M.goal(data),done=M.studyMinutes(data,now),backlog=ts.filter(t=>!t.done&&t.date<now);
 const top=document.createElement('section');top.id='d47-next';top.className='d47-card d47-next';
 top.innerHTML=`<div><span class="d47-eyebrow">YOUR NEXT ACTION</span>${nextAction(ts,w)}</div>
 <div class="d47-target"><small>STUDY TARGET</small><strong>${hrs(done)} / ${hrs(target)}</strong><div class="d47-bar"><i style="width:${Math.min(100,done/target*100)}%"></i></div><small>${done>=target?'Target achieved':hrs(target-done)+' left'} · logged time</small></div>`;
 const countdown=host.querySelector('#ml26-countdown');if(countdown)countdown.after(top);else host.prepend(top);
 const section=document.createElement('section');section.id='d47-daily';section.className='d47-card';
 const items=taskList(view),testDate=view==='yesterday'?S.plus(now,-1):view==='tomorrow'?S.plus(now,1):now,dayTests=M.testItems(testDate);
 const budget=`<div class="d47-budget">${[['Study & tests',w.study],['Revisions',w.rev],['Test analysis',w.analysis],['Daily recall',w.recall],['Buffer',w.buffer]].map(([n,v])=>`<div><small>${n}</small><b>${hrs(v)}</b></div>`).join('')}</div>`;
 section.innerHTML=`<div class="d47-heading"><div><span class="d47-eyebrow">DAILY EXECUTION</span><h2>Plan your day</h2></div>${button('backlog','Backlog · '+backlog.length)}</div>
 <p>Unfinished estimated workload ${hrs(w.total)} / ${hrs(target)} · ${w.over?'Over target by '+hrs(w.over):'Within target'}. Logged study time is tracked separately above.</p>${budget}
 <small>Estimates use 150 min per new topic, 60 min per scheduled PNP test, 60 min for its analysis, 30 min daily recall, and the plan’s review and FLT durations. Buffer is remaining capacity.</small>
 <div class="d47-tabs">${[['today','Today'],['yesterday','Yesterday missed'],['tomorrow','Tomorrow']].map(([v,name])=>`<button type="button" data-d47="view" data-key="${v}" aria-pressed="${view===v}">${name}</button>`).join('')}</div>
 <div>${items.slice(0,20).map(taskRow).join('')||'<p>No scheduled checkpoints in this view.</p>'}${items.length>20?`<p>${items.length-20} more · open the revision dashboard.</p>`:''}
 ${view!=='yesterday'&&dayTests.length?`<p>Scheduled PNP tests</p>${dayTests.map(t=>`<div class="d47-row"><span>${esc(t.title)}</span>${button('test','Open library')}</div>`).join('')}`:''}</div>
 <p>${button('plan','Open daily planner')} ${button('dashboard','Revision dashboard')}</p>`;
 const quote=host.querySelector('#ml28-quote'),launch=host.querySelector('#ex-launch')||host.querySelector('#dp-launch');
 if(launch)launch.after(section);else if(quote)quote.after(section);else host.append(section);
 const stats=M.topicStats(data,ts),bySubject=new Map();
 for(const x of stats){const a=bySubject.get(x.subject)||[];a.push(x);bySubject.set(x.subject,a)}
 const risk=stats.filter(x=>x.score<70||x.overdue).sort((a,b)=>a.score-b.score).slice(0,6);
 const long=ts.filter(t=>t.stage>=45);
 const todayWeek=M.weekly(data,now);
 const panel=document.createElement('section');panel.id='d47-insights';panel.className='d47-card';
 panel.innerHTML=`<div class="d47-heading"><div><span class="d47-eyebrow">RETENTION & WORKLOAD</span><h2>Your revision outlook</h2></div>${button('weekly','Weekly review')}</div>
 <div class="d47-two"><div><h3>Retention health</h3><p>Confidence-adjusted practice and due-checkpoint completion. Results are provisional with fewer than three answered questions.</p>
 ${[...bySubject].map(([s,arr])=>`<div class="d47-stat"><span>${esc(s)} <small>· ${arr.length} topics</small></span><b>${progress(arr.reduce((a,x)=>a+x.score,0)/arr.length)}</b></div>`).join('')||'<p>No matching revision or practice data yet.</p>'}
 </div><div><h3>Topics to revisit</h3>${risk.map(x=>`<div class="d47-row"><div><strong>${esc(x.topic)}</strong><small>${esc(x.subject)} · ${progress(x.score)} · ${x.correctGuesses} correct guesses · ${x.overdue} overdue ${x.limited?'· limited evidence':''}</small></div>${button('practice','Practice',M.identity(x.subject,x.topic))}</div>`).join('')||'<p>No at-risk topics identified yet.</p>'}</div></div>
 <details><summary>How retention is estimated</summary><p>Practice score = (correct answers − 0.5 × correct guesses or low-confidence answers) ÷ attempted. The retention estimate averages practice score and completion of due checkpoints when both exist. If only one exists, it is shown alone. Topic names must match exactly after spacing and case are normalised. Unrated correct answers count as full credit. This is a planning indicator.</p></details>
 <h3>Next 14 days</h3><div class="d47-heat">${Array.from({length:14},(_,i)=>S.plus(now,i)).map(d=>{const z=M.work(data,d,ts);return `<button type="button" class="d47-day ${z.band}" data-d47="date" data-key="${d}"><b>${short(d)}</b><small>${hrs(z.total)}</small></button>`}).join('')}</div>
 <h3>Monthly workload heatmap</h3><div class="d47-heat">${(()=>{let a=[],d=selected.slice(0,7)+'-01';while(d.slice(0,7)===selected.slice(0,7)){a.push(d);d=S.plus(d,1)}return a.map(d=>{const z=M.work(data,d,ts);return `<button type="button" class="d47-day ${z.band}" data-d47="date" data-key="${d}"><b>${short(d)}</b><small>${hrs(z.total)}</small></button>`}).join('')})()}</div>
 <p>Green ≤ 70% of target · yellow ≤ 100% · red above target. Select any day to see details and review suggestions.</p>
 <h3>Weekly review</h3><p>${todayWeek.completed} checkpoints completed · ${todayWeek.overdue} currently overdue · ${todayWeek.n?progress(100*todayWeek.correct/todayWeek.n):'—'} practice accuracy</p>
 <h3>Long-term retention</h3><p>Subject-level D45, D60 and D90 checkpoints, calculated from the last D30 in each subject.</p>
 ${long.slice().sort((a,b)=>a.date.localeCompare(b.date)).filter(t=>!t.done).slice(0,8).map(t=>`<div class="d47-stat"><span>${esc(t.subject)} · D${t.stage} · ${esc(t.title)}</span><b>${short(t.date)}</b></div>`).join('')||'<p>No upcoming long-term checkpoints.</p>'}`;
 section.after(panel);
 if(S.weekday(now)===0&&!pendingSunday){let key='ml47-weekly-'+now;try{if(!sessionStorage.getItem(key)){pendingSunday=true;setTimeout(()=>{if(tab==='dashboard'&&!document.querySelector('dialog[open]')&&$('cloudGate')?.classList.contains('cloud-hidden')){sessionStorage.setItem(key,'1');weeklyDialog()}else pendingSunday=false},350)}}catch(_){}}
}
function modal(html){
 dlg.innerHTML=html+`<div class="d47-actions">${button('close','Close')}</div>`;
 if(!dlg.open)dlg.showModal();
}
function weeklyDialog(){
 const w=M.weekly(data),pct=(n,d)=>d?Math.round(100*n/d)+'%':'—';
 modal(`<span class="d47-eyebrow">WEEKLY REVIEW</span><h2>Your week · ${short(w.start)}–${short(w.end)}</h2>
 <div class="d47-budget">${[['Scheduled',w.scheduled],['Completed this week',w.completed],['Overdue now',w.overdue],['Study time',hrs(w.hours)+' / '+hrs(w.goal)],['MCQ accuracy',pct(w.correct,w.n)],['Guess accuracy',pct(w.guessC,w.guessN)]].map(([n,v])=>`<div><small>${n}</small><b>${esc(v)}</b></div>`).join('')}</div>
 <p>Currently identifiable late work · ${w.created} created, ${w.cleared} completed late. Counts use the original dates and saved completion dates, so rescheduling history is not reconstructed.</p>
 <h3>Weak topics</h3>${w.weak.map(x=>`<p>${esc(x.subject)} · ${esc(x.topic)} · ${progress(x.accuracy)} accuracy · ${x.n} questions</p>`).join('')||'<p>At least three attempts per topic are needed.</p>'}
 <h3>Tests</h3>${w.tests.map(a=>`<p>${esc(a.name)} · ${Number(score(a)).toFixed(2)} marks · ${a.correct}/${a.total} correct</p>`).join('')||'<p>No recorded tests this week.</p>'}
 <h3>Next week’s overloaded days</h3><p>${w.next.length?w.next.map(short).join(' · '):'None in the current plan.'}</p>
 <p>Scheduled and completed counts can cover different checkpoints when work is done early or late.</p>`);
}
function dayDialog(date){
 selected=date;const w=M.work(data,date),future=S.plus(date,1);
 const recommendations=w.due.filter(t=>t.stage>1).map(t=>{
  const target=Array.from({length:14},(_,i)=>S.plus(future,i)).find(d=>S.valid(d)&&d>=S.now()&&M.work(data,d).total+M.estimated(t)<=M.goal(data));
  return {t,target};
 });
 modal(`<span class="d47-eyebrow">${w.over?'OVERLOADED':'WORKLOAD DETAILS'}</span><h2>${label(date)}</h2><p>${hrs(w.total)} unfinished estimated work · ${hrs(M.goal(data))} target${w.over?' · '+hrs(w.over)+' over':''}</p>
 <div class="d47-budget">${[['Study & tests',w.study],['Revisions',w.rev],['Test analysis',w.analysis],['Daily recall',w.recall]].map(([n,v])=>`<div><small>${n}</small><b>${hrs(v)}</b></div>`).join('')}</div>
 ${w.due.map(t=>`<div class="d47-row"><div><strong>${esc(t.title)}</strong><small>${esc(t.subject)} · ${stage(t)} · ${hrs(M.estimated(t))}</small></div></div>`).join('')||'<p>No unfinished checkpoints.</p>'}
 ${w.tests.map(t=>`<p>${esc(t.title)} · 1h estimated</p>`).join('')}
 <details ${w.over?'open':''}><summary>Suggest redistribution</summary><p>These suggestions move one review only after you choose it. Later dates stay as scheduled.</p>
 ${recommendations.map(({t,target})=>`<div class="d47-row"><div><strong>${esc(t.subject)} · ${stage(t)}</strong><small>${esc(t.title)}</small></div>${target?button('move','Move to '+short(target),JSON.stringify([t.key,target])):'<small>No suitable day in next 14 days</small>'}</div>`).join('')||'<p>No review checkpoints available to move. New topics can be moved from Spaced revision.</p>'}</details>`);
}
const oldWrong=wrongQueue;
wrongQueue=function(){
 const scores=new Map(M.topicStats(data).map(x=>[M.identity(x.subject,x.topic),x.score]));
 return oldWrong().sort((a,b)=>(scores.get(M.identity(a.h.subject,a.h.topic))??101)-(scores.get(M.identity(b.h.subject,b.h.topic))??101));
};
document.addEventListener('click',async ev=>{
 const b=ev.target.closest('[data-d47]');if(!b)return;
 const a=b.dataset.d47,k=b.dataset.key;
 try{
 if(a==='close'){dlg.close();return}
 if(a==='view'){view=k;draw();return}
 if(a==='plan'){show('dailyPlanner');return}
 if(a==='backlog'){show('backlogTracker');return}
 if(a==='dashboard'){show('execution');return}
 if(a==='test'){show('exam');return}
 if(a==='weekly'){weeklyDialog();return}
 if(a==='date'){dayDialog(k);return}
 if(a==='practice'){
  const [subject,topic]=JSON.parse(k),found=wrongQueue().some(q=>M.identity(q.h.subject,q.h.topic)===M.identity(subject,topic));
  show('smart');if(tab==='smart'&&found)startWrong(subject,topic);return;
 }
 if(a==='study'){const temp=document.createElement('button');temp.dataset.t40='start';temp.dataset.key=k;document.body.append(temp);temp.click();temp.remove();return}
 const p=M.plan(data);if(!p)return;
 if(a==='tick'){
  const t=M.tasks(data).find(t=>t.key===k);if(!t)return;
  const old=data.plan35,oldState=data.execution36,next=structuredClone(p);if(t.done)delete next.done[k];else next.done[k]=S.now();
  data.plan35=next;data.execution36=structuredClone(data.execution36||{logs:[],checks:{},statuses:{}});delete data.execution36.statuses[k];
  try{await save()}catch(e){data.plan35=old;data.execution36=oldState;throw e}return;
 }
 if(a==='move'){
  const [key,date]=JSON.parse(k),t=M.tasks(data).find(t=>t.key===key);
  if(!t||t.done||t.stage<=1||!S.valid(date)||date<S.now())throw Error('This suggestion is no longer valid.');
  if(M.work(data,date).total+M.estimated(t)>M.goal(data))throw Error('The suggested day is now over the target. Reopen the calendar.');
  const old=data.plan35,next=structuredClone(p);next.retry[key]=date;data.plan35=next;
  try{await save()}catch(e){data.plan35=old;throw e}
  dayDialog(selected);return;
 }
 }catch(e){alert('Could not update the plan. '+e.message)}
});
const prior=render;
render=function(...args){const out=prior.apply(this,args);if(tab==='dashboard')draw();return out};
})();
