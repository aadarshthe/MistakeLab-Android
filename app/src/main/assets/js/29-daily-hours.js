(() => {
'use strict';
const S=Study35, dlg=document.createElement('dialog');dlg.id='hours-dialog';document.body.append(dlg);
const state=()=>data.hours41||{goal:660,manual:[]};
const today41=()=>S.now();
function minutes(day){
 const sessions=(data.tools40?.sessions||[]).filter(x=>x.date===day).reduce((n,x)=>n+(Number(x.seconds)||0)/60,0);
 const manual=state().manual.filter(x=>x.date===day).reduce((n,x)=>n+x.minutes,0);
 return Math.max(0,sessions+manual);
}
function display(n){const m=Math.floor(n);return Math.floor(m/60)+'h '+String(m%60).padStart(2,'0')+'m'}
function streak(){
 const goal=state().goal;let d=today41(),n=0;
 if(minutes(d)<goal)d=S.plus(d,-1);
 while(minutes(d)>=goal){n++;d=S.plus(d,-1)}
 return n;
}
const btn=(a,t,k='')=>`<button type="button" class="alt" data-hours="${a}" data-key="${esc(k)}">${esc(t)}</button>`;
async function saveHours(next){
 const old=data.hours41;data.hours41=next;
 try{await save()}catch(err){data.hours41=old;throw err}
}
function draw(){
 const host=$('dashboard');if(!host)return;
 $('daily-hours')?.remove();
 const s=state(),d=today41(),m=minutes(d),pct=Math.round(100*m/s.goal),done=m>=s.goal;
 const week=Array.from({length:7},(_,i)=>S.plus(d,i-6));
 const card=document.createElement('section');card.id='daily-hours';card.className='hours-card';
 card.innerHTML=`<div class="hours-top"><div><span class="hours-label">DAILY STUDY TARGET</span><h2>Study hours</h2>
 <div class="hours-value">${display(m)} <small>/ ${display(s.goal)}</small></div></div>
 <span class="hours-status ${done?'achieved':''}">${done?'✓ Target achieved':pct+'% complete'}</span></div>
 <div class="hours-bar" role="progressbar" aria-label="Daily study target" aria-valuenow="${Math.min(100,pct)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.min(100,pct)}%"></i></div>
 <div class="hours-meta"><span>${done?'Goal reached today':'Remaining '+display(Math.max(0,s.goal-m))}</span><span>⚡ ${streak()} day target streak</span></div>
 <div class="hours-week">${week.map(day=>{const n=minutes(day),date=new Date(day+'T12:00:00Z').toLocaleDateString('en-GB',{weekday:'short',timeZone:'UTC'});return `<div class="${n>=s.goal?'hit':''} ${day===d?'current':''}" title="${day} · ${display(n)}"><b>${n>=s.goal?'✓':n>0?'•':'–'}</b><small>${date}</small><small>${display(n)}</small></div>`}).join('')}</div>
 <div class="hours-actions">${btn('log','+ Log study time')}${btn('goal','Edit target')}${btn('history','Study history')}</div>`;
 const countdown=host.querySelector('#ml26-countdown');if(countdown)countdown.after(card);else host.prepend(card);
}
function form(kind){
 const s=state(),goal=kind==='goal';
 dlg.innerHTML=`<form><h2>${goal?'Daily study target':'Log study time'}</h2>
 ${goal?`<label>Hours per day<input name="hours" type="number" min="1" max="24" step="0.25" required value="${s.goal/60}"></label>`:
 `<p>Enter additional study time. Timer sessions saved through Study tools already count.</p>
 <label>Date<input name="date" type="date" max="${today41()}" required value="${today41()}"></label>
 <label>Subject or topic<input name="topic" required maxlength="150"></label>
 <label>Minutes studied<input name="minutes" type="number" min="1" max="1440" required></label>`}
 <p role="alert" id="hours-error"></p><div class="hours-actions"><button>Save</button>${btn('close','Cancel')}</div></form>`;
 dlg.querySelector('form').onsubmit=async ev=>{
  ev.preventDefault();const f=new FormData(ev.target),next=structuredClone(s);
  try{
   if(goal){const n=Number(f.get('hours'))*60;if(n<60||n>1440)throw Error('Choose a target between 1 and 24 hours.');next.goal=n;}
   else{
    const date=f.get('date'),n=Number(f.get('minutes')),topic=String(f.get('topic')).trim();
    if(!topic||!/^20\d\d-\d\d-\d\d$/.test(date)||date>today41()||!Number.isInteger(n)||n<1||n>1440)throw Error('Check the date, topic and minutes.');
    if(minutes(date)+n>1440)throw Error('Total study time cannot exceed 24 hours in one day.');
    next.manual.push({id:uid(),date,topic,minutes:n});
   }
   await saveHours(next);dlg.close();draw();
  }catch(err){dlg.querySelector('#hours-error').textContent=err.message}
 };
 dlg.showModal();
}
function history(){
 const s=state(),days=Array.from({length:30},(_,i)=>S.plus(today41(),-i)).filter(d=>minutes(d)>0);
 dlg.innerHTML=`<h2>Study history</h2><p>Last 30 days with recorded study time.</p>
 ${days.map(d=>`<div class="hours-history"><b>${d}</b><span>${display(minutes(d))}</span></div>`).join('')||'<p>No recorded study time yet.</p>'}
 <h3>Manual entries</h3>${s.manual.slice().reverse().map(x=>`<div class="hours-history"><span>${esc(x.date)} · ${esc(x.topic)} · ${display(x.minutes)}</span>${btn('delete','Delete',x.id)}</div>`).join('')}
 <div class="hours-actions">${btn('close','Close')}</div>`;
 if(!dlg.open)dlg.showModal();
}
document.addEventListener('click',async ev=>{
 const b=ev.target.closest('[data-hours]');if(!b)return;
 const a=b.dataset.hours;
 try{
  if(a==='close')dlg.close();
  if(a==='log'||a==='goal')form(a);
  if(a==='history')history();
  if(a==='delete'&&confirm('Delete this manual study entry?')){
   const next=structuredClone(state());next.manual=next.manual.filter(x=>x.id!==b.dataset.key);await saveHours(next);history();
  }
 }catch(err){alert('Could not save study time. '+err.message)}
});
const prior=render;
render=function(...args){const result=prior.apply(this,args);if(tab==='dashboard')draw();return result};
})();
