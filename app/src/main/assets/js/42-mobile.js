(() => {
'use strict';
const S=Study35, M=Dashboard47, body=document.body;
const paths={
 home:'M3 10 12 3l9 7v11h-6v-7H9v7H3Z',
 test:'M5 4h14v17H5ZM9 3h6v3H9ZM9 11h6m-6 5h4',
 plan:'M3 6h18v15H3ZM7 3v5m10-5v5M3 11h18M7 15h3m3 0h3',
 chart:'M4 20h16M6 16V9m6 7V4m6 12v-5',
 user:'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21a8 7 0 0 1 16 0Z',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
 next:'m9 6 6 6-6 6', back:'M20 12H4m7-7-7 7 7 7',
 plus:'M5 12h14M12 5v14', arrow:'M4 12h16m-7-7 7 7-7 7',
 check:'m5 12 4 4L19 6', more:'M3 4h7v7H3zm11 0h7v7h-7zM3 15h7v6H3zm11 0h7v6h-7z',
 book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1Zm0 0v14',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l3 2',
 retry:'M3 5v6h6M3 11a9 9 0 1 1 2 7M12 7v5l4 2',
 close:'m6 6 12 12M6 18 18 6'
};
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>';
const act=(key,label,cls='')=>'<button type="button" class="'+cls+'" data-m="'+key+'">'+label+'</button>';
const groups=[['Study',['dailyPlanner','spaced','execution','backlogTracker','revision','preparationTools']],['Practice',['exam','mocks','mistakes','smart']],['Progress',['insights','subjectperf','strategy']],['Storage',['files']]];
const dock=[['dashboard','Home','home'],['dailyPlanner','Plan','plan'],['exam','Tests','test'],['insights','Stats','chart'],['all','More','more']];
const tools=$('workspace-toolbar');
const frame=document.createElement('div');frame.id='m-frame';
frame.innerHTML='<div id="m-head"></div><div id="m-dock" role="navigation" aria-label="Main">'+dock.map(([k,t,i])=>act(k,icon(i)+t)).join('')+'</div>';
body.prepend(frame);
const sheet=document.createElement('dialog');sheet.id='m-sheet';body.append(sheet);
const header=document.querySelector('body>header');
const logo='<img src="assets/mistake-mark.webp" alt="">MistakeLab';
let library='saved', expanded=false, last='', day=S.now(), scope='today';
const pad=m=>Math.floor(m/60)+'h '+Math.floor(m%60)+'m';
const date=(d,options)=>new Date(d+'T12:00:00Z').toLocaleDateString('en-GB',{...options,timeZone:'UTC'});
const close=()=>{if(sheet.open)sheet.close(); if(header.parentElement===sheet)tools.after(header)};
sheet.addEventListener('close',()=>{if(!sheet.open&&header.parentElement===sheet)tools.after(header)});
function openSheet(which){
 close();
 sheet.innerHTML='<div class="m-row"><h2>'+(which==='account'?'Account':which==='all'?'All tools':'Search')+'</h2><button data-m="close" class="m-round" aria-label="Close">'+icon('close')+'</button></div>';
 if(which==='account'){
  sheet.insertAdjacentHTML('beforeend',`<div class="m-profile"><span class="m-avatar">${icon('user')}</span><div><strong>${esc($('cloudAccount').textContent)}</strong><small>${esc($('cloudStatus').textContent)}</small></div></div><p class="m-section">Account</p>`);
  sheet.append(header);
  sheet.insertAdjacentHTML('beforeend',`<p class="m-section">Preferences</p><div class="m-reminders"><h3>Revision reminders</h3><p>Choose a daily reminder time. Notifications open the app to see current tasks.</p><div id="m-reminder-fields"></div><small id="m-reminder-status" role="status"></small></div>`+act('files',icon('book')+'Uploads & backup'+icon('next'),'m-link'));
  const fields=$('m-reminder-fields'), bridge=window.MistakeLabReminders;
  let settings={};try{settings=bridge?JSON.parse(bridge.settings()):{}}catch(_){}
  fields.innerHTML=['morning','evening'].map(slot=>{const x=settings[slot]||{enabled:false,hour:slot==='morning'?8:20,minute:0},time=String(x.hour).padStart(2,'0')+':'+String(x.minute).padStart(2,'0');return `<label class="m-reminder-row"><span><input type="checkbox" data-reminder="${slot}" ${x.enabled?'checked':''}> ${slot==='morning'?'Morning':'Evening'}</span><input type="time" data-reminder-time="${slot}" value="${time}"></label>`}).join('');
  $('m-reminder-status').textContent=bridge?(settings.permission?'Times may vary with Android battery settings.':'Allow notifications when prompted in Android settings.'):'Reminders are available in the Android app.';
  fields.onchange=e=>{const row=e.target.closest('.m-reminder-row');if(!row)return;const box=row.querySelector('[data-reminder]'),time=row.querySelector('[data-reminder-time]');if(!bridge){$('m-reminder-status').textContent='Reminders are available in the Android app.';return}const [h,m]=time.value.split(':').map(Number);if(!Number.isInteger(h)||!Number.isInteger(m))return;bridge.configure(box.dataset.reminder,box.checked,h,m);$('m-reminder-status').textContent='Saved. Allow notifications if Android asks.';};
 }else{
  sheet.insertAdjacentHTML('beforeend','<label class="m-find">'+icon('search')+'<input type="search" placeholder="Find a tool" aria-label="Find a tool"></label><div id="m-results"></div>');
  const input=sheet.querySelector('input');
  function filter(){
   const q=input.value.trim().toLowerCase();
   $('m-results').innerHTML=groups.map(([name,keys])=>{
    const list=keys.filter(k=>tabs[k]&&(name+' '+tabs[k]).toLowerCase().includes(q));
    return list.length?'<h3>'+name+'</h3>'+list.map(k=>act(k,esc(tabs[k])+icon('next'),'m-link')).join(''):'';
   }).join('')||'<p>No tools found.</p>';
  }
  filter();input.oninput=filter;
 }
 sheet.showModal();sheet.scrollTop=0;
 if(which==='search')sheet.querySelector('input').focus();
}
function chrome(){
 const isHome=tab==='dashboard',current=dock.find(x=>x[0]===tab)?.[0]||'all';
 if(last!==tab){
  $('m-head').innerHTML=(isHome?act('dashboard',logo,'m-brand'):'<button class="m-round" aria-label="Back" data-m="back">'+icon('back')+'</button><strong>'+esc(tabs[tab])+'</strong>')+
  '<button class="m-round" data-m="account" aria-label="Account, sync and theme">'+icon('user')+'</button>';
  for(const b of $('m-dock').children)b.setAttribute('aria-current',b.dataset.m===current?'page':'false');
  last=tab;
 }
}
function home(){
 const root=$('dashboard'), quote=$('ml28-quote');
 $('m-home')?.remove();
 const now=S.now(),t=M.tasks(data), mins=Math.floor(M.studyMinutes(data,now)),goal=M.goal(data);
 const late=t.filter(x=>x.date<now&&!x.done).length,rev=t.filter(x=>x.date===now&&!x.done&&x.stage>1).length;
 const weekStart=S.plus(now,-((S.weekday(now)+6)%7));
 const when=scope==='today'?now:scope==='missed'?S.plus(now,-1):S.plus(now,1);
 const rows=t.filter(x=>x.date===when&&(scope!=='missed'||!x.done)).sort((a,b)=>Number(!!a.done)-Number(!!b.done)||M.priority(a)-M.priority(b));
 const home=document.createElement('div');home.id='m-home';
 const shortcuts=[['custom','Add topic','plus'],['spaced','Revision','retry'],['mistakes','Mistakes','book'],['smart','Practice','check']];
 home.innerHTML=`
 <button data-m="search" class="m-find">${icon('search')}Search study tools${icon('arrow')}</button>
 <div class="m-hero"><div><div class="m-cap">UPSC Prelims 2027</div><div id="m-days"></div>
 <span>23 May 2027</span>${act('dailyPlanner','Plan my day '+icon('arrow'),'m-black')}</div><img src="assets/study.svg" alt=""></div>
 <div class="m-today"><div><small>TODAY’S PLAN</small><h2>Ready to study?</h2><p>${t.filter(x=>x.date===now&&!x.done&&x.stage===1).length} new topics · ${rev} revisions due · ${late} overdue</p></div>${act('dailyPlanner','Start studying '+icon('arrow'),'m-black')}</div>
 <div class="m-row"><h2>Study time</h2><button data-hours="log" class="m-pill">${icon('plus')} Log time</button></div>
 <div class="m-time"><button data-hours="goal" aria-label="Change daily study target"><b>${pad(mins)}</b> / ${pad(goal)}</button><button data-hours="history">${mins>=goal?'Goal reached':pad(goal-mins)+' left'} ${icon('next')}</button></div>
 <progress aria-label="Daily study time" max="${goal}" value="${Math.min(mins,goal)}"></progress>
 <div class="m-week">${Array.from({length:7},(_,i)=>{
  const d=S.plus(weekStart,i),hit=M.studyMinutes(data,d)>=goal;
  return '<button data-d47="date" data-key="'+d+'" aria-label="'+date(d,{month:'long',day:'numeric'})+' '+pad(M.studyMinutes(data,d))+'" class="'+(d===now?'now ':'')+(hit?'hit':'')+'">'+date(d,{weekday:'short'}).slice(0,2)+'<strong>'+(hit?'✓':Number(d.slice(-2)))+'</strong></button>';
 }).join('')}</div>
 <div class="m-row"><h2>Quick actions</h2>${act('all','See all','m-pill')}</div>
 <div class="m-quick">${shortcuts.map(([k,n,i])=>act(k,'<span>'+icon(i)+'</span>'+n)).join('')}</div>
 <div id="m-quote"></div>
 <div class="m-row"><h2>Daily planner</h2>${act('backlogTracker','Backlog · '+late,'m-pill')}</div>
 <div class="m-tabs">${[['missed','Yesterday'],['today','Today'],['next','Tomorrow']].map(([k,n])=>'<button data-scope="'+k+'" aria-pressed="'+(scope===k)+'">'+n+'</button>').join('')}</div>
 <div class="m-tasks">${rows.slice(0,4).map(x=>`<div class="m-task"><button data-d47="tick" data-key="${esc(x.key)}" aria-label="${x.done?'Undo':'Complete'} ${esc(x.title)}" aria-pressed="${!!x.done}"><span>${x.done?icon('check'):''}</span></button><div><small>${esc(x.subject)} · ${x.stage?'D'+x.stage:'Test'}</small><b>${esc(x.title)}</b></div>${x.done?'':`<button data-d47="study" data-key="${esc(x.key)}" class="m-pill">Start</button>`}</div>`).join('')||'<p>'+(scope==='missed'?'No unfinished topics from yesterday.':'No study topics scheduled. '+act('custom','Add a topic','m-pill'))+'</p>'}</div>
 ${act('dailyPlanner','Open daily planner'+icon('next'),'m-link')}
 ${act('execution','Today’s revision workload <span>'+rev+' due</span>'+icon('next'),'m-link')}
 ${act('reports',(expanded?'Hide':'Show')+' full dashboard '+icon('next'),'m-link')}`;
 root.prepend(home);
 if(quote)$('m-quote').append(quote);
 root.classList.toggle('m-full',expanded);
 updateDays();
}
function updateDays(){
 const d=$('m-days'),n=$('ml26-days');
 if(d&&n)d.textContent=(Number(n.textContent)>0?n.textContent+' ':'')+($('ml26-days-label')?.textContent||'days left');
}
function setLibrary(mode){
 library=mode;
 const host=$('exam');
 host.dataset.mode=mode;
 for(const b of host.querySelectorAll('[data-library]'))b.setAttribute('aria-pressed',String(b.dataset.library===mode));
}
function setupLibrary(){
 const host=$('exam'),pdf=$('qp')?.closest('.panel');
 const entering=!!active&&tab==="exam"&&!body.classList.contains("m-taking");if(entering)window.scrollTo(0,0);
 body.classList.toggle('m-taking',!!active&&tab==='exam');
 if(!pdf||!$('text-quiz-import')||$('m-library'))return;
 pdf.classList.add('m-pdf');
 host.insertAdjacentHTML('afterbegin','<div class="m-tabs" id="m-library">'+[['saved','My tests'],['pdf','Import PDF'],['text','Paste text']].map(([k,n])=>'<button data-library="'+k+'">'+n+'</button>').join('')+'</div>');
 setLibrary(pending?'review':library==='review'?'saved':library);
}
window.mlReviewDraft=()=>setLibrary('review');
const prior=render;
render=function(...args){const result=prior.apply(this,args);chrome();if(tab==='dashboard')home();return result};
const prev=show;
show=function(k){close();const before=tab;const out=prev(k);if(before!==tab||k==='dashboard')window.scrollTo(0,0);return out};
const observer=new MutationObserver(setupLibrary);observer.observe($('exam'),{childList:true});
$('m-local').onclick=()=>$('cloudGuest').click();
sheet.addEventListener('click',e=>{if(e.target===sheet&&e.clientY<sheet.getBoundingClientRect().top)close()});
$('cloudLogin').addEventListener('click',close,true);
$('cloudSignout').addEventListener('click',close,true);
$('cloudReload').addEventListener('click',close,true);
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.library){setLibrary(b.dataset.library);return}
 if(b.dataset.scope){scope=b.dataset.scope;home();return}
 const k=b.dataset.m;if(!k)return;
 if(k==='close')close();
 else if(k==='back')window.mlBack();
 else if(['account','search','all'].includes(k))openSheet(k);
 else if(k==='custom')$('custom-dashboard')?.click();
 else if(k==='reports'){
  expanded=!expanded;home();if(expanded)$('d47-next')?.scrollIntoView({block:'start'});
 }else if(Object.hasOwn(tabs,k)){if(k==='exam')library='saved';show(k)}
});
window.mlBack=()=>{
 const modal=[...document.querySelectorAll('dialog[open]')].pop();
 if(modal){modal.close();return true}
 if(!$('cloudGate').classList.contains('cloud-hidden')){
  if(!$('ml33LoginView').hidden){window.ml33View('home');return true}
  return false;
 }
 if(active)return false;
 if(tab==='exam'&&library!=='saved'&&$('m-library')){setLibrary('saved');window.scrollTo(0,0);return true}
 if(tab!=='dashboard'){if(!$('wn-back').disabled)$('wn-back').click();else show('dashboard');return true}
 return false;
};
const refresh=()=>{if(tab==='dashboard'&&day!==S.now()){day=S.now();scope='today';render()}else updateDays()};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
setInterval(refresh,60000);
chrome();setupLibrary();
if(window.__mlLocalReady)render();
})();
