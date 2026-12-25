(() => {
'use strict';
const S=Study35,root=document.createElement('section');
root.id='execution';root.className='hide';document.querySelector('main').append(root);
tabs.execution='Revision dashboard';
navIcons.execution='<path d="M3 20h18M6 17v-5m6 5V5m6 12V9"/>';
const e=esc, today=()=>S.now(), fmtDay=d=>new Date(d+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'});
const state=()=>data.execution36||{logs:[],checks:{},statuses:{}};
const plan=()=>data.plan35&&Array.isArray(data.plan35.rows)?data.plan35:null;
const tasks=()=>plan()?S.list(plan()):[];
const pct=(c,n)=>n?100*c/n:null;
const level=v=>v===null?'No data':v>=85?'Strong':v>=70?'Good':v>=50?'Needs revision':'Weak';
const color=v=>v===null?'none':v>=85?'green':v>=70?'lime':v>=50?'amber':'red';
const label=(k,v)=>'<div class="ex-metric"><small>'+e(k)+'</small><strong>'+e(v)+'</strong></div>';
const button=(a,t,k='')=>'<button type="button" class="alt" data-ex="'+a+'" data-key="'+e(k)+'">'+e(t)+'</button>';
const dateNow=()=>today();
const status=(t,s)=>t.done?'Completed':s.statuses[t.key]==='Partial'?'Partial':t.date!==t.original?'Rescheduled':'Pending';
const testOn=d=>PNP35.topics.filter(t=>t.batch===d).map(t=>'PNP Test '+t.test+' · '+t.subject);
function loadStats(s){
 const rows=s.logs.slice();
 // Include existing completed test questions in topic performance.
 for(const a of data.attempts||[])for(const q of a.rows||[])if(q.status!=='Skipped')rows.push({subject:q.subject,topic:q.topic,attempted:1,correct:+(q.status==='Correct'),guessed:+['Guess','Guessed','Low','Random'].includes(q.confidence),random:+(q.confidence==='Random')});
 const g=new Map();
 for(const r of rows){
  const k=JSON.stringify([r.subject,r.topic]);const x=g.get(k)||{subject:r.subject,topic:r.topic,n:0,c:0,guess:0,random:0,py:0,pyc:0};
  x.n+=r.attempted;x.c+=r.correct;x.guess+=r.guessed||0;x.random+=r.random||0;x.guessCorrect=(x.guessCorrect||0)+(r.guessCorrect||0);
  if(r.source==='PYQ'){x.py+=r.attempted;x.pyc+=r.correct}
  g.set(k,x);
 }
 return [...g.values()].sort((a,b)=>a.c/a.n-b.c/b.n);
}
function workload(d,ts){
 const due=ts.filter(t=>t.date===d&&!t.done);
 const reviews=due.filter(t=>t.stage>1),fresh=due.filter(t=>t.stage===1),tests=testOn(d);
 // Planning estimate uses 150 minutes per new topic plus 30 minutes daily recall.
 const demand=reviews.reduce((n,t)=>n+t.minutes,0)+fresh.length*150+tests.length*120+(ts.length&&d>=plan().start&&d<S.exam?30:0);
 const target=Number(data.hours41?.goal)||660;
 return {due,reviews,fresh,tests,demand,band:demand<=target*.7?'green':demand<=target?'amber':'red'};
}
let selected=today(),mode='day',subject='All subjects',editing='';
function draw(){
 const s=state(),p=plan(),ts=tasks(),w=workload(selected,ts),stats=loadStats(s);
 const total=ts.filter(t=>t.stage>0),pending=total.filter(t=>!t.done&&t.date<dateNow());
 const scored=stats.reduce((a,x)=>a+x.n,0),correct=stats.reduce((a,x)=>a+x.c,0);
 const monday=S.plus(selected,-((S.weekday(selected)+6)%7)),weekEnd=S.plus(monday,6);
 const week=total.filter(t=>t.original>=monday&&t.original<=weekEnd);
 const done=week.filter(t=>t.done).length;
 const analysis=(data.attempts||[]).filter(a=>a.date>=(mode==='final'?'2027-04-23':monday)&&a.date<=(mode==='final'?'2027-05-22':weekEnd));
 const weeklyRows=[...s.logs.filter(r=>r.date>=monday&&r.date<=weekEnd),...(data.attempts||[]).filter(a=>a.date>=monday&&a.date<=weekEnd).flatMap(a=>(a.rows||[]).filter(q=>q.status!=='Skipped').map(q=>({attempted:1,correct:+(q.status==='Correct')})))];
 const weeklyN=weeklyRows.reduce((n,r)=>n+r.attempted,0),weeklyC=weeklyRows.reduce((n,r)=>n+r.correct,0);
 const weak=stats.filter(x=>pct(x.c,x.n)<70);
 let html='<div class="ex-head"><div><small>UPSC CSE 2027</small><h2>Revision dashboard</h2></div>'+button('today','Today')+'</div>';
 html+='<div class="ex-grid">'+label('Topics',p?p.rows.length:0)+label('Study checkpoints',total.length)+label('Overdue',pending.length)+label('Practice accuracy',scored?pct(correct,scored).toFixed(1)+'%':'—')+'</div>';
 html+='<div class="ex-tabs">'+['day','performance','mistakes','weekly','final'].map((m,i)=>button('view',['Daily plan','Performance','Mistake types','Sunday review','Final 30 days'][i],m)).join('')+'</div>';
 if(!p)html+='<p>Set up your plan in Spaced revision first. '+button('plan','Open spaced revision')+'</p>';
 if(!p?.master)html+='<div class="ex-card"><h3>Integrated master schedule</h3><p>Polity restarts on 22 December, Economy E1–E12 restarts in pairs, and E13 keeps its 21 December start.</p>'+button('master','Use master schedule')+'</div>';
 if(mode==='day'){
  html+='<div class="ex-card"><div class="ex-head"><h3>Daily execution</h3><input aria-label="Selected date" id="ex-date" type="date" value="'+e(selected)+'"></div>';
  html+='<p><span class="ex-badge '+w.band+'">'+({green:'Manageable',amber:'Moderate',red:'Overloaded'}[w.band])+'</span> Estimated demand '+(w.demand/60).toFixed(1)+'h · '+((Number(data.hours41?.goal)||660)/60)+'h target</p>';
  html+='<div class="ex-grid">'+label('New topics',w.fresh.length)+label('Revisions due',w.reviews.length)+label('PNP tests',w.tests.length)+label('Overdue',pending.length)+'</div>';
  html+='<p>'+e(w.tests.join(' · ')||'No scheduled PNP sectional test')+'</p><small>Estimate uses 150 min per new topic, 60 min per PNP test, 60 min for analysis and 30 min daily recall, plus scheduled reviews. Actual times vary.</small>';
  const priority=t=>t.stage===1||!t.stage?1:[3,5,2].includes(t.stage)?2:3;
  html+=w.due.slice().sort((a,b)=>priority(a)-priority(b)).map(t=>'<article class="ex-row"><b>P'+priority(t)+' · '+e(t.subject)+' · '+(t.stage?'D'+t.stage:'Test')+'</b><p>'+e(t.title)+'</p><small>'+e(status(t,s))+' · '+fmtDay(t.date)+'</small><div class="ex-tabs">'+button('complete',t.done?'Mark pending':'Complete',t.key)+button('partial','Partial',t.key)+button('move','Reschedule',t.key)+button('log','Record results',t.key)+'</div></article>').join('');
  html+='<h3>Next 14 days</h3><div class="ex-heat">'+Array.from({length:14},(_,i)=>{const d=S.plus(selected,i),v=workload(d,ts);return '<button class="ex-day '+v.band+'" data-ex="date" data-key="'+d+'">'+fmtDay(d)+'<small>'+v.reviews.length+' reviews</small></button>'}).join('')+'</div></div>';
  const month=selected.slice(0,7), first=month+'-01';
  const monthDays=[];for(let d=first;d.startsWith(month);d=S.plus(d,1))monthDays.push(d);
  html+='<h3>Monthly workload heatmap</h3><div class="ex-heat">'+monthDays.map(d=>{const v=workload(d,ts);return '<button class="ex-day '+v.band+'" data-ex="date" data-key="'+d+'">'+fmtDay(d)+'<small>'+(v.demand/60).toFixed(1)+'h</small></button>'}).join('')+'</div>';
  html+='<div class="ex-card"><h3>Backlog recovery</h3><p>Move individual reviews into a free day. Changing D1 in Spaced revision recalculates the topic cycle.</p>'+pending.slice(0,25).map(t=>'<p>'+e(t.subject)+' · D'+t.stage+' · '+fmtDay(t.date)+' '+button('move','Reschedule',t.key)+'</p>').join('')+(pending.length>25?'<p>Showing first 25. Use Spaced revision → Catch up for the full list.</p>':'')+'</div>';
 }
 if(mode==='performance'){
  html+='<div class="ex-card"><h3>Topic mastery</h3><p>Accuracy is correct ÷ attempted. Guessed and random answers remain visible for review. Thresholds are personal targets.</p>'+button('log','Record results');
  const subjects=[...new Set(stats.map(x=>x.subject))];if(!subjects.includes(subject))subject='All subjects';
  html+='<label>Subject<select id="ex-subject">'+['All subjects',...subjects].map(x=>'<option '+(x===subject?'selected':'')+'>'+e(x)+'</option>').join('')+'</select></label>';
  html+='<div class="ex-heat">'+stats.filter(x=>subject==='All subjects'||x.subject===subject).map(x=>'<div class="ex-metric"><span class="ex-badge '+color(pct(x.c,x.n))+'">'+pct(x.c,x.n).toFixed(0)+'%</span><p>'+e(x.topic)+'</p></div>').join('')+'</div>';
  html+='<details><summary>Saved revision records</summary>'+(s.logs||[]).map(r=>'<p>'+e(r.topic)+' · '+e(r.source)+' · '+r.correct+'/'+r.attempted+' · '+e(r.notes||'')+' '+button('deleteLog','Delete record',r.id)+'</p>').join('')+'</details>';
  html+=stats.filter(x=>subject==='All subjects'||x.subject===subject).map(x=>{const v=pct(x.c,x.n);return '<article class="ex-row"><b>'+e(x.subject)+' · '+e(x.topic)+'</b><p><span class="ex-badge '+color(v)+'">'+level(v)+' · '+v.toFixed(1)+'%</span> '+(x.n<3?'Provisional · ':'')+x.c+'/'+x.n+' correct</p><small>'+x.guess+' guessed · '+x.random+' random · '+(x.guessCorrect||0)+' correct guesses · PYQs '+x.pyc+'/'+x.py+'</small></article>'}).join('')+'</div>';
 }
 if(mode==='mistakes'){
  html+='<div class="ex-card"><h3>Classify mistakes</h3><p>Conceptual, factual and analytical errors can be revised at D7 and D15.</p>';
  const mistakes=data.mistakes||[];
  html+=mistakes.map(m=>'<article class="ex-row"><b>'+e(m.subject)+' · '+e(m.topic)+'</b><p>'+e(m.prompt||m.question||'')+'</p><select data-classify="'+e(m.id)+'">'+['Unclassified','Conceptual','Factual','Analytical'].map(v=>'<option '+((m.category36||'Unclassified')===v?'selected':'')+'>'+v+'</option>').join('')+'</select>'+button('review','Schedule D7 / D15',m.id)+'</article>').join('')||'<p>No mistakes saved yet.</p>';
  html+=(s.errorReviews||[]).map(r=>'<p>'+e(r.title)+' · '+fmtDay(r.date)+' '+button('errorDone',r.done?'Undo':'Reviewed',r.id)+'</p>').join('');
  html+='<h3>Scheduled error reviews</h3>'+(s.errorReviews||[]).map(r=>'<p>'+e(r.title)+' · '+fmtDay(r.date)+' '+button('errorDone',r.done?'Undo':'Reviewed',r.id)+'</p>').join('')+'</div>';
 }
 if(mode==='weekly'||mode==='final'){
  const final=mode==='final', end=final?'2027-05-22':weekEnd, start=final?'2027-04-23':monday;
  const range=total.filter(t=>t.original>=start&&t.original<=end);
  html+='<div class="ex-card"><h3>'+(final?'Final 30 days':'Weekly review')+'</h3><p>'+fmtDay(start)+' – '+fmtDay(end)+'</p><div class="ex-grid">'+label('Scheduled',range.length)+label('Completed',range.filter(t=>t.done).length)+label('Weekly accuracy',weeklyN?pct(weeklyC,weeklyN).toFixed(1)+'%':'—')+label('Tests analysed',analysis.filter(a=>s.checks['analysis-'+a.id]).length)+'</div>';
  html+='<h3>Carry forward</h3>'+weak.slice(0,10).map(x=>'<p>'+e(x.subject)+' · '+e(x.topic)+' · '+pct(x.c,x.n).toFixed(1)+'%</p>').join('')+'<p>Prioritise full-length tests, PYQs, mistake review, current affairs and CSAT.</p>';
  for(const k of ['Weekly tests analysed','Pending work reviewed','Tomorrow planned'])html+='<label class="ex-check"><input type="checkbox" data-check="'+e(start+'-'+k)+'" '+(s.checks[start+'-'+k]?'checked':'')+'> '+e(k)+'</label>';
  html+='<h3>Test analysis</h3>'+analysis.map(a=>'<label class="ex-check"><input type="checkbox" data-check="analysis-'+e(a.id)+'" '+(s.checks['analysis-'+a.id]?'checked':'')+'> '+e(a.name)+' · '+score(a).toFixed(2)+' marks · '+a.correct+'/'+a.total+' correct · '+a.wrong+' wrong · '+(a.total-a.correct-a.wrong)+' skipped · reviewed</label>').join('')+'</div>';
 }
 root.innerHTML=html;
}
async function save36(s){data.execution36=s;await save();draw()}
root.addEventListener('change',async ev=>{
 const el=ev.target,s=structuredClone(state());
 if(el.id==='ex-date'&&S.valid(el.value)){selected=el.value;draw()}
 if(el.id==='ex-subject'){subject=el.value;draw()}
 if(el.dataset.check){s.checks[el.dataset.check]=el.checked;await save36(s)}
 if(el.dataset.classify){const m=data.mistakes.find(x=>x.id===el.dataset.classify);if(m){m.category36=el.value;await save();draw()}}
});
const dialog=document.createElement('dialog');dialog.id='ex-dialog';document.body.append(dialog);
function modal(title,body,submit){
 dialog.innerHTML='<form><h3>'+e(title)+'</h3>'+body+'<p role="alert" id="ex-error"></p><button>Save</button> <button type="button" class="alt" id="ex-cancel">Cancel</button></form>';
 dialog.querySelector('#ex-cancel').onclick=()=>dialog.close();
 dialog.querySelector('form').onsubmit=async ev=>{ev.preventDefault();try{await submit(new FormData(ev.target));dialog.close();draw()}catch(err){dialog.querySelector('#ex-error').textContent=err.message}};
 dialog.showModal();
}
function logForm(key=''){
 const t=tasks().find(x=>x.key===key);
 modal('Record revision results','<label>Subject<input name="subject" required value="'+e(t?.subject||'')+'"></label><label>Topic<input name="topic" required value="'+e(t?.title||'')+'"></label><label>Source<select name="source"><option>Practice</option><option>PYQ</option><option>Mock</option></select></label>'+
 ['attempted','correct','guessed','random'].map(k=>'<label>'+k+'<input type="number" name="'+k+'" min="'+(k==='attempted'?1:0)+'" step="1" required value="'+(k==='attempted'?10:0)+'"></label>').join('')+
 '<label>Correct guesses<input name="guessCorrect" type="number" min="0" step="1" value="0" required></label><p>Guessed and random are separate counts within attempted.</p><label>Weak areas / correct guesses / repeated concepts<input name="notes"></label>',async f=>{
 const n=+f.get('attempted'),c=+f.get('correct'),g=+f.get('guessed'),r=+f.get('random');
 const gc=+f.get('guessCorrect');if(c>n||g+r>n||gc>c||gc>g+r||c-gc>n-g-r)throw Error('Counts cannot exceed attempted.');
 const s=structuredClone(state());s.logs.push({id:uid(),key,date:today(),subject:f.get('subject'),topic:f.get('topic'),source:f.get('source'),attempted:n,correct:c,guessed:g,random:r,guessCorrect:gc,notes:f.get('notes')});await save36(s);
 });
}
root.addEventListener('click',async ev=>{
 const b=ev.target.closest('[data-ex]');if(!b)return;
 const a=b.dataset.ex,k=b.dataset.key,s=structuredClone(state()),p=plan(),t=tasks().find(x=>x.key===k);
 if(a==='view'){mode=k;draw();return}
 if(a==='today'||a==='date'){selected=a==='today'?today():k;draw();return}
 if(a==='plan'){show('spaced');return}
 if(a==='master'){
  if(!confirm('Replace the current study schedule with the integrated master dates? Personal topics stay. Checks and retries for changed dates will be cleared. Unchanged checkpoints and test results stay.'))return;
  const next=S.master();
  if(p){
   next.extra=!!p.extra;
   // Keep personal topics when switching the published schedule.
   const known=new Set(PNP35.topics.map(t=>t.id));
   next.rows.push(...p.rows.filter(r=>!known.has(r.id)).map(r=>({...r,custom:true})));
   next.start=[next.start,...next.rows.map(r=>r.day)].sort()[0];
   const old=new Map(S.list(p).map(t=>[t.key,t]));
   for(const t of S.list(next)){const prev=old.get(t.key);if(prev&&prev.original===t.original){if(p.done[t.key])next.done[t.key]=p.done[t.key];if(p.retry[t.key])next.retry[t.key]=p.retry[t.key];}}
  }
  data.plan35=next;selected=today();await save();draw();return;
 }
 if(a==='log'){logForm(k);return}
 if(a==='deleteLog'){if(confirm('Delete this revision performance record?')){s.logs=s.logs.filter(r=>r.id!==k);await save36(s)}return}
 if(a==='complete'&&p&&t){if(t.done)delete p.done[k];else p.done[k]=today();delete s.statuses[k];await save36(s)}
 if(a==='partial'&&p&&t){delete p.done[k];s.statuses[k]='Partial';await save36(s)}
 if(a==='move'&&p&&t){
  const suggested=Array.from({length:14},(_,i)=>S.plus(today(),i+1)).find(d=>S.valid(d)&&workload(d,tasks()).demand<=420)||S.plus(today(),1);
  modal('Reschedule checkpoint','<label>New date<input type="date" name="date" required min="'+today()+'" max="2027-05-22" value="'+suggested+'"></label><p>A lighter day is suggested. Only this checkpoint moves. Use Change D1 for a full cycle.</p>',async f=>{const d=f.get('date');if(!S.valid(d)||d<today())throw Error('Choose a valid future date.');if(t.stage===1)throw Error('Change the topic start in Spaced revision → Tracker.');p.retry[k]=d;delete p.done[k];s.statuses[k]='Rescheduled';await save36(s)});
 }
 if(a==='review'){const m=data.mistakes.find(x=>x.id===k);if(!m)return;s.errorReviews??=[];for(const n of [6,14])if(!s.errorReviews.some(r=>r.m===k&&r.n===n))s.errorReviews.push({id:uid(),m:k,n,date:S.plus(today(),n),title:m.topic+' · D'+(n+1),done:false});await save36(s)}
 if(a==='errorDone'){const r=s.errorReviews.find(x=>x.id===k);if(r)r.done=!r.done;await save36(s)}
});
const old=render;render=function(){old();if(tab==='execution')draw();if(tab==='dashboard'){
 $('ex-launch')?.remove();const b=document.createElement('div');b.id='ex-launch';b.className='ex-card';
 const w=workload(today(),tasks());b.innerHTML='<h3>Today’s revision workload</h3><p><span class="ex-badge '+w.band+'">'+w.reviews.length+' reviews due</span> · '+w.fresh.length+' new topics</p>'+button('open','Open revision dashboard');
 b.querySelector('button').onclick=()=>show('execution');$('dashboard').prepend(b);
}}; 
})();
