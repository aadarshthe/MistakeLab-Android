(() => {
'use strict';
const S=Study35,root=document.createElement('section');
root.id='dailyPlanner';root.className='hide';document.querySelector('main').append(root);
tabs.dailyPlanner='Daily planner';
navIcons.dailyPlanner='<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18M7 14h5m-5 3h8"/>';
let view='today';
const plan=()=>data.plan35&&Array.isArray(data.plan35.rows)?data.plan35:null;
const day=()=>S.now();
const dateLabel=d=>new Date(d+'T12:00:00Z').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'});
const btn=(action,label,key='')=>`<button type="button" class="alt" data-dp="${action}" data-key="${esc(key)}">${esc(label)}</button>`;
function all(){
 const p=plan();if(!p)return [];
 const tasks=new Map(S.list(p).map(t=>[t.key,t]));
 return p.rows.map(r=>({...r,first:tasks.get(r.id+'-1'),checks:S.days(p).map(n=>tasks.get(r.id+'-'+n)).filter(Boolean)})).sort((a,b)=>a.day.localeCompare(b.day));
}
function draw(){
 const p=plan(),rows=all(),now=day(),yesterday=S.plus(now,-1);
 const completed=rows.filter(r=>r.first?.done).length;
 const today=rows.filter(r=>r.day===now),prev=rows.filter(r=>r.day===yesterday);
 const remaining=rows.filter(r=>!r.first?.done);
 const selected=view==='today'?today:view==='yesterday'?prev:remaining;
 const due=p?S.list(p).filter(t=>t.stage>1&&t.date===now&&!t.done):[];
 const overdue=p?S.list(p).filter(t=>t.stage>1&&t.date<now&&!t.done):[];
 const count=rows.length,percent=count?Math.round(100*completed/count):0;
 const cards=[['today','Today',today.length],['yesterday','Yesterday',prev.length],['remaining','Remaining topics',remaining.length]];
 root.innerHTML=`
 <div class="dp-heading"><div><span class="dp-kicker">UPSC CSE 2027 · STUDY WORKSPACE</span><h2>Daily planner</h2><p>${dateLabel(now)} · Your study schedule</p></div>
 <button type="button" data-dp="add">+ Add my topics</button></div>
 <div class="dp-overview"><div><span class="dp-kicker">First study progress</span><strong>${completed} / ${count} topics</strong><div class="dp-progress"><i style="width:${percent}%"></i></div></div><b>${percent}%</b></div>
 <div class="dp-stats"><div><small>Today’s topics</small><strong>${today.length}</strong></div><div><small>Reviews due today</small><strong>${due.length}</strong></div><div><small>Overdue reviews</small><strong>${overdue.length}</strong></div></div>
 <div class="dp-tabs">${cards.map(([id,name,n])=>`<button type="button" data-dp="view" data-key="${id}" aria-pressed="${view===id}"><strong>${name}</strong><span>${n} topics</span></button>`).join('')}</div>
 <div class="dp-panel"><div class="dp-panel-head"><div><span class="dp-kicker">TOPIC LIST</span><h3>${view==='today'?'Today’s study':view==='yesterday'?'Yesterday’s study':'Remaining first studies'}</h3></div><small>${view==='remaining'?'All dates':dateLabel(view==='today'?now:yesterday)}</small></div>
 ${selected.map(r=>`<article class="dp-row"><div><span class="dp-kicker">${esc(r.subject)} · ${dateLabel(r.day)}</span><h4>${esc(r.title)}</h4><small>${r.checks.filter(t=>t.done).length} / ${r.checks.length} revision checkpoints</small></div>
 <div class="dp-actions"><span class="dp-status ${r.first?.done?'done':r.day<now?'late':''}">${r.first?.done?'Completed':r.day<now?'Overdue':'Pending'}</span>${btn('open','View cycle',r.id)}${r.first?btn('tick',r.first.done?'Undo D1':'Complete D1',r.id):''}</div></article>`).join('')||'<p>No topics in this view yet.</p>'}
 </div>
 ${view==='today'?`<div class="dp-panel"><div class="dp-panel-head"><div><span class="dp-kicker">RECALL</span><h3>Reviews due today</h3></div><small>${due.length} pending</small></div>
 ${due.map(t=>`<article class="dp-row"><div><span class="dp-kicker">${esc(t.subject)} · D${t.stage}</span><h4>${esc(t.title)}</h4></div>${btn('review','Complete review',t.key)}</article>`).join('')||'<p>All caught up for today.</p>'}</div>`:''}
 `;
}
root.addEventListener('click',async ev=>{
 const b=ev.target.closest('[data-dp]');if(!b)return;
 const {dp,key}=b.dataset,p=plan();
 if(dp==='view'){view=key;draw();return;}
 if(dp==='add'){show('spaced');$('custom-spaced')?.click();return;}
 if(dp==='open'){
  show('spaced');
  $('spaced').querySelector('[data-act=tab][data-key=matrix]')?.click();
  return;
 }
 if(!p)return;
 const task=dp==='tick'?S.list(p).find(t=>t.key===key+'-1'):S.list(p).find(t=>t.key===key);
 if(!task)return;
 const next=structuredClone(p);
 if(task.done)delete next.done[task.key];else next.done[task.key]=day();
 data.plan35=next;
 try{await save();draw();}catch(err){data.plan35=p;alert('Could not save progress. '+err.message);draw();}
});
let lastDay=day();
setInterval(()=>{const now=day();if(now!==lastDay){lastDay=now;if(tab==='dailyPlanner')draw();}},30000);
const prior=render;
render=function(...args){
 const result=prior.apply(this,args);
 if(tab==='dailyPlanner')draw();
 if(tab==='dashboard'){
  $('dp-launch')?.remove();
  const box=document.createElement('div');box.id='dp-launch';box.className='dp-panel dp-launch';
  const p=plan(),now=day(),rows=all(),n=rows.filter(r=>r.day===now).length;
  box.innerHTML=`<div><span class="dp-kicker">DAILY PLANNER</span><h3>Today’s study</h3><small>${n} scheduled topics · ${rows.filter(r=>!r.first?.done).length} remaining</small></div><button type="button">Open planner →</button>`;
  box.querySelector('button').onclick=()=>show('dailyPlanner');
  $('dashboard').prepend(box);
  const dashboard=$('dashboard'),quote=dashboard.querySelector('#ml28-quote');
  if(quote){
   let anchor=quote;
   for(const id of ['dp-launch','custom-dashboard','ex-launch','subject-heatmap']){
    const card=dashboard.querySelector('#'+id);
    if(card){anchor.after(card);anchor=card;}
   }
  }
 }
 return result;
};
})();
