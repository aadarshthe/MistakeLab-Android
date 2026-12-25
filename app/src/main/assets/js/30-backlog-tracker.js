(() => {
'use strict';
const S=Study35,root=document.createElement('section');
root.id='backlogTracker';root.className='hide';document.querySelector('main').append(root);
tabs.backlogTracker='Backlog tracker';
navIcons.backlogTracker='<path d="M4 5h16v15H4zM8 9h8m-8 4h8m-8 4h5"/>';
const plan=()=>data.plan35&&Array.isArray(data.plan35.rows)?data.plan35:null;
const state=()=>data.execution36||{logs:[],checks:{},statuses:{}};
const btn=(a,t,k='')=>`<button type="button" class="alt" data-bl="${a}" data-key="${esc(k)}">${esc(t)}</button>`;
const dateLabel=d=>new Date(d+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'});
const priority=t=>t.stage===1||!t.stage?1:[2,3,5].includes(t.stage)?2:3;
function entries(){
 const p=plan();if(!p)return [];
 const s=state();
 return S.list(p).filter(t=>!t.done&&(t.date<S.now()||s.statuses[t.key]==='Partial'||(p.retry[t.key]&&t.date!==t.original))).sort((a,b)=>priority(a)-priority(b)||a.date.localeCompare(b.date));
}
let filter='All',subject='All';
function draw(){
 const p=plan(),s=state(),items=entries(),names=[...new Set(items.map(t=>t.subject))].sort();
 if(!names.includes(subject))subject='All';
 const visible=items.filter(t=>(subject==='All'||t.subject===subject)&&(filter==='All'||(filter==='Partial'?s.statuses[t.key]==='Partial':filter==='Rescheduled'?!!p.retry[t.key]:t.date<S.now())));
 root.innerHTML=`<div class="bl-head"><div><span class="bl-kicker">Revision recovery</span><h2>Backlog tracker</h2><p>Review missed and partially completed checkpoints.</p></div>${btn('dashboard','Revision dashboard')}</div>
 <div class="bl-stats"><div><small>Overdue</small><strong>${items.filter(t=>t.date<S.now()).length}</strong></div><div><small>Partial</small><strong>${items.filter(t=>s.statuses[t.key]==='Partial').length}</strong></div><div><small>Rescheduled</small><strong>${items.filter(t=>p?.retry[t.key]).length}</strong></div></div>
 <div class="bl-filters"><label>Status<select id="bl-status">${['All','Overdue','Partial','Rescheduled'].map(x=>`<option ${x===filter?'selected':''}>${x}</option>`).join('')}</select></label>
 <label>Subject<select id="bl-subject">${['All',...names].map(x=>`<option ${x===subject?'selected':''}>${esc(x)}</option>`).join('')}</select></label></div>
 <div class="bl-list">${visible.map(t=>`<article class="bl-row"><div class="bl-kicker">Priority ${priority(t)} · ${esc(t.subject)} · ${t.stage?'D'+t.stage:'Test'}</div>
 <h3>${esc(t.title)}</h3><p>${s.statuses[t.key]==='Partial'?'Partial':p.retry[t.key]?'Rescheduled':'Overdue'} · Due ${dateLabel(t.date)} · ${t.minutes} min planned</p>
 <div class="bl-actions">${btn('complete','Complete',t.key)}${btn('partial','Partial',t.key)}${btn('move',t.stage===1?'Change start':'Reschedule',t.key)}</div></article>`).join('')||'<p>No matching backlog items.</p>'}</div>
 <p>Moving a review keeps the rest of its cycle. Changing D1 recalculates the topic’s dates.</p>`;
}
async function persist(){await save();draw()}
const dlg=document.createElement('dialog');dlg.id='backlog-dialog';document.body.append(dlg);
function move(t){
 const p=plan();
 if(t.stage===1){show('spaced');$('spaced').querySelector('[data-act=tab][data-key=matrix]')?.click();return;}
 const suggested=Array.from({length:14},(_,i)=>S.plus(S.now(),i+1)).find(d=>S.valid(d)&&S.total(S.dayPlan(p,d).reviews)+t.minutes<=120)||S.plus(S.now(),1);
 dlg.innerHTML=`<form><h2>Reschedule checkpoint</h2><p>${esc(t.title)}</p><label>New date<input name="date" type="date" required min="${S.now()}" max="2027-05-22" value="${suggested}"></label><p id="bl-error" role="alert"></p><button>Save date</button> ${btn('close','Cancel')}</form>`;
 dlg.querySelector('form').onsubmit=async ev=>{
  ev.preventDefault();const d=new FormData(ev.target).get('date');
  if(!S.valid(d)||d<S.now()){$('bl-error').textContent='Choose a valid date from today onward.';return;}
  const next=structuredClone(p);next.retry[t.key]=d;delete next.done[t.key];const oldState=data.execution36;data.execution36=structuredClone(state());delete data.execution36.statuses[t.key];data.plan35=next;
  try{await persist();dlg.close()}catch(err){data.plan35=p;data.execution36=oldState;$('bl-error').textContent=err.message}
 };
 dlg.showModal();
}
root.addEventListener('change',ev=>{
 if(ev.target.id==='bl-status'){filter=ev.target.value;draw()}
 if(ev.target.id==='bl-subject'){subject=ev.target.value;draw()}
});
document.addEventListener('click',async ev=>{
 const b=ev.target.closest('[data-bl]');if(!b)return;
 const a=b.dataset.bl,k=b.dataset.key;
 if(a==='open'){show('backlogTracker');return}
 if(a==='dashboard'){show('execution');return}
 if(a==='close'){dlg.close();return}
 const p=plan(),t=entries().find(x=>x.key===k);if(!p||!t)return;
 if(a==='move'){move(t);return}
 const old=structuredClone(p),oldState=data.execution36;
 const next=structuredClone(state());
 if(a==='complete'){p.done[k]=S.now();delete next.statuses[k]}
 if(a==='partial'){next.statuses[k]='Partial'}
 data.execution36=next;
 try{await persist()}catch(err){data.plan35=old;data.execution36=oldState;alert('Could not save backlog update. '+err.message);draw()}
});
function attach(){
 const host=$('execution');if(!host||host.querySelector('#bl-launch'))return;
 const box=document.createElement('div');box.id='bl-launch';box.className='bl-launch';
 box.innerHTML=`<div><strong>Backlog tracker</strong><small>${entries().length} items to review</small></div>${btn('open','Open backlog tracker →')}`;
 host.prepend(box);
}
const prior=render;
render=function(...args){const out=prior.apply(this,args);if(tab==='backlogTracker')draw();attach();return out};
const observer=new MutationObserver(()=>{if(!$('bl-launch'))attach()});
observer.observe($('execution'),{childList:true});
attach();
})();
