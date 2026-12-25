(() => {
'use strict';
const S=Study35;
const dialog=document.createElement('dialog');
dialog.id='custom-topic-dialog';document.body.append(dialog);
const escapeText=esc;
function open(){
 const p=data.plan35, subjects=[...new Set([...S.subjects,'CSAT','Current Affairs','Other',...(p?.rows||[]).map(r=>r.subject)])];
 dialog.innerHTML=`<form id="custom-topic-form">
 <div class="custom-head"><h2>Add your topics</h2><button type="button" class="alt" id="custom-close">Close</button></div>
 <p>Enter one topic per line. MistakeLab will generate each topic’s revision dates.</p>
 <label>Subject<input name="subject" list="custom-subjects" required maxlength="80" placeholder="e.g. Polity" value="Polity"></label>
 <datalist id="custom-subjects">${subjects.map(s=>`<option value="${escapeText(s)}"></option>`).join('')}</datalist>
 <label>Topics<textarea name="topics" rows="5" required maxlength="12000" placeholder="Fundamental Rights&#10;DPSP&#10;Fundamental Duties"></textarea></label>
 <label>First study date<input name="date" type="date" required min="2000-01-01" max="2027-05-22" value="${S.now()<S.exam?S.now():S.start}"></label>
 <label>Schedule<select name="spacing"><option value="same">All topics on the first date</option><option value="daily">One topic per day</option></select></label>
 <label class="custom-check"><input name="extra" type="checkbox" ${p?.extra?'checked':''}> Include optional D2 for the whole plan</label>
 <div id="custom-preview" aria-live="polite"></div><p id="custom-error" role="alert"></p>
 <button type="submit">Generate revision schedule</button>
 </form>`;
 const form=dialog.querySelector('form'), f=()=>new FormData(form);
 const lines=v=>[...new Set(String(v).split(/\n/).map(x=>x.trim()).filter(Boolean))];
 function preview(){
  const v=f(), topics=lines(v.get('topics')||''), day=v.get('date'), daily=v.get('spacing')==='daily';
  const box=dialog.querySelector('#custom-preview');
  if(!S.valid(day)||!topics.length){box.textContent='Enter a topic and a valid start date to preview.';return;}
  const stages=[1,...(v.has('extra')?[2]:[]),3,5,7,15,30];
  const shown=topics.slice(0,5).map((t,i)=>{
   const d=S.plus(day,daily?i:0);
   return t+' — '+stages.map(n=>'D'+n+' '+(S.plus(d,n-1)<S.exam?S.plus(d,n-1):'after cutoff')).join(' · ');
  });
  box.textContent=topics.length+' topic(s) · '+shown.join('\n')+(topics.length>5?'\nMore topics will follow the same pattern.':'');
 }
 form.addEventListener('input',preview);form.addEventListener('change',preview);
 dialog.querySelector('#custom-close').onclick=()=>dialog.close();
 form.onsubmit=async ev=>{
  ev.preventDefault();
  try{
   const v=f(), subject=String(v.get('subject')).trim(), topics=lines(v.get('topics')), day=v.get('date');
   if(!subject||!topics.length||topics.length>100||topics.some(t=>t.length>300)||!S.valid(day))throw Error('Enter a subject, 1–100 topics of up to 300 characters, and a valid date.');
   const next=p?structuredClone(p):S.empty(day,v.has('extra'));
   const existing=new Set(next.rows.filter(r=>r.subject.toLowerCase()===subject.toLowerCase()).map(r=>r.title.toLowerCase()));
   if(topics.some(t=>existing.has(t.toLowerCase())))throw Error('A topic already exists in this subject. Remove duplicates or use a different title.');
   const daily=v.get('spacing')==='daily';
   if(!S.valid(S.plus(day,daily?topics.length-1:0)))throw Error('The last start date is after the study cutoff.');
   if(v.has('extra'))next.extra=true;
   for(const [i,title] of topics.entries())S.insert(next,{id:'custom-'+uid(),subject,title,custom:true},S.plus(day,daily?i:0));
   const old=data.plan35;data.plan35=next;
   try{await save();}catch(err){data.plan35=old;throw err;}
   dialog.close();show('spaced');
   $('spaced').querySelector('[data-act=tab][data-key=matrix]')?.click();
   const msg=document.createElement('p');msg.className='custom-success';msg.setAttribute('role','status');msg.textContent=topics.length+' topic(s) added with revision dates.';
   $('spaced').prepend(msg);
  }catch(err){dialog.querySelector('#custom-error').textContent=err.message;}
 };
 preview();dialog.showModal();
}
function mount(){
 for(const [id,target] of [['custom-spaced',$('spaced')],['custom-dashboard',$('dashboard')]]){
  if(!target||$(id))continue;
  const b=document.createElement('button');b.id=id;b.type='button';b.className='alt custom-add';b.textContent='+ Add my topics';b.onclick=open;
  target.prepend(b);
 }
}
const prior=render;
render=function(...args){const result=prior.apply(this,args);mount();return result;};
mount();
// The tracker redraws its content when changing dates and views.
const observer=new MutationObserver(()=>{if(!$('custom-spaced'))mount();});
observer.observe($('spaced'),{childList:true});
})();
