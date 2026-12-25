(() => {
'use strict';
const S=Study35,M=Preparation48,root=document.createElement('section');root.id='preparationTools';root.className='hide';document.querySelector('main').append(root);
tabs.preparationTools='Preparation tools';navIcons.preparationTools='<path d="M4 4h16v16H4zM8 9h8M8 13h8M8 17h5"/>';
const dlg=document.createElement('dialog');dlg.id='p48-dialog';document.body.append(dlg);
const state=()=>data.prep48||{actions:{},track:[],recalls:{},source:null};
const button=(action,label,key='')=>`<button type="button" class="alt" data-p48="${action}" data-key="${esc(key)}">${esc(label)}</button>`;
const time=n=>Math.floor(n/60)+'h '+String(Math.round(n%60)).padStart(2,'0')+'m';
let view='actions',month=S.now().slice(0,7);
async function commit(next){const old=data.prep48;data.prep48=next;try{await save()}catch(e){data.prep48=old;throw e}}
function modal(html){dlg.innerHTML=html+`<div class="p48-actions">${button('close','Close')}</div>`;if(!dlg.open)dlg.showModal()}
function openTools(tabName){view=tabName;show('preparationTools')}
function checklist(t){
 if(t.stage===3)return ['Close notes and write everything you remember.','Check the source and mark omissions.','Recall missed points once more.'];
 if(t.stage===5)return ['List important facts, articles and relationships.','Check against your source.','Create a few recall questions.'];
 if(t.stage===7)return ['Retry incorrect MCQs without looking at answers.','Practise relevant verified PYQs.','Record the reason for each mistake.'];
 if(t.stage===15)return ['Review weak areas and short notes.','Explain the weakest concept aloud.','Try a new question.'];
 if(t.stage===30)return ['Take a closed-book retention test.','Check accuracy and confidence.','Schedule extra recall for weak areas.'];
 if(t.stage>=45)return ['Consolidate this subject using short notes.','Practise mixed questions and verified PYQs.','Review errors and update weak areas.'];
 return ['Study the topic and understand the connections.','Practise relevant questions.','Record important mistakes.'];
}
function checkpoint(key){
 const t=Dashboard47.tasks(data).find(x=>x.key===key);if(!t)return;
 const saved=state().recalls[key]||{},date=new Date(t.date+'T12:00:00Z').toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
 const prompt=`Act as a UPSC mentor. Help me revise ${t.subject} — ${t.title} at ${t.stage?'D'+t.stage:'test'} level. ${checklist(t).join(' ')} Ask one active-recall question at a time and wait for my answer. Do not reveal the answer before I attempt it. Distinguish actual UPSC PYQs from practice questions and cite the source for any PYQ.`;
 modal(`<div class="p48-kicker">CHECKPOINT ACTIVITY</div><h2>${esc(t.subject)} · ${t.stage?'D'+t.stage:'Test'}</h2><h3>${esc(t.title)}</h3><p>Due ${esc(date)} · ${esc(t.key)} · ${esc(S.steps[t.stage]?.[0]||'Practice')}</p>
 <ol>${checklist(t).map(x=>`<li>${esc(x)}</li>`).join('')}</ol>
 <form id="p48-recall"><label>My recall and weak points<textarea name="notes" rows="4" placeholder="Write what you recalled before checking your notes">${esc(saved.notes||'')}</textarea></label>
 <label><input type="checkbox" name="complete" ${t.done?'checked':''}> Mark checkpoint complete</label><button type="submit">Save recall</button></form>
 <details><summary>AI study prompt</summary><p>Copy this prompt into your preferred AI chat.</p><textarea id="p48-prompt" readonly rows="5">${esc(prompt)}</textarea>${button('copy','Copy prompt')}</details>`);
 dlg.querySelector('#p48-recall').onsubmit=async ev=>{
  ev.preventDefault();const f=new FormData(ev.target),next=structuredClone(state()),oldPlan=data.plan35,nextPlan=structuredClone(oldPlan);
  next.recalls??={};next.recalls[key]={notes:String(f.get('notes')||'').trim(),date:S.now()};
  if(f.has('complete'))nextPlan.done[key]=nextPlan.done[key]||S.now();else delete nextPlan.done[key];
  data.plan35=nextPlan;
  try{await commit(next);dlg.close()}catch(e){data.plan35=oldPlan;alert('Could not save recall. '+e.message)}
 };
}
window.ml48Checkpoint=checkpoint;
function diagnosisHTML(a){
 const d=M.diagnosis(a),pct=d.attempted?Math.round(100*(d.attempted-d.wrong)/d.attempted)+'%':'—';
 return `<div class="panel p48-card" id="p48-diagnosis"><div class="p48-kicker">AFTER THE TEST</div><h2>Test diagnosis</h2>
 <div class="p48-grid">${[['Attempted',d.attempted],['Accuracy',pct],['Wrong',d.wrong],['Unattempted',d.skipped],['Wrong and confident',d.confidentWrong],['Correct guesses',d.correctGuess],['Negative marks',d.negative.toFixed(2)]].map(([k,v])=>`<div><small>${k}</small><b>${v}</b></div>`).join('')}</div>
 <h3>Topics to review</h3>${d.topics.slice(0,8).map(x=>`<p>${esc(x.subject)} · ${esc(x.name)} · ${x.wrong} wrong · ${x.skipped} skipped · ${x.guessed} correct guesses</p>`).join('')||'<p>No question-level issues recorded.</p>'}
 <p>Suggestions use the question labels and confidence you recorded. Check the explanation and record the cause before choosing a corrective action.</p>${button('actions','Open corrective actions')}</div>`;
}
const previousView=viewAttempt;
viewAttempt=function(id){previousView(id);const a=(data.attempts||[]).find(x=>x.id===id);if(!a)return;const exam=$('exam');exam.querySelector('#p48-diagnosis')?.remove();const first=exam.querySelector(':scope > .panel');if(first)first.insertAdjacentHTML('afterend',diagnosisHTML(a))};
function actionsPage(){
 const mistakes=(data.mistakes||[]).slice().reverse(),acts=state().actions||{};
 return `<div class="p48-card"><h2>Mistake → corrective action</h2><p>Record the cause, correction and next step for a saved mistake. Due dates are reminders; the revision cycle is not changed.</p>
 ${mistakes.map(m=>{const a=acts[m.id];return `<article class="p48-row"><div><b>${esc(m.subject)} · ${esc(m.topic)}</b><p>${esc(String(m.prompt||'').slice(0,220))}</p><small>${a?esc(a.status)+' · '+esc(a.next||'No next step')+(a.date?' · Due '+esc(a.date):''):'No corrective action yet'}</small></div>${button('edit-action',a?'Edit action':'Add action',m.id)}</article>`}).join('')||'<p>No saved mistakes yet. Complete a test or add a mistake first.</p>'}</div>`;
}
function actionForm(id){
 const m=(data.mistakes||[]).find(x=>x.id===id);if(!m)return;const a=state().actions?.[id]||{};
 modal(`<h2>Corrective action</h2><p>${esc(m.subject)} · ${esc(m.topic)}</p><form id="p48-action-form">
 <label>Why was it wrong?<select name="reason">${['Conceptual','Factual','Analytical','Misread question','Guessing','Time management','Other'].map(x=>`<option ${x===(a.reason||m.category36)?'selected':''}>${x}</option>`).join('')}</select></label>
 <label>Correction<textarea name="correction" rows="3">${esc(a.correction||'')}</textarea></label>
 <label>Next action<textarea name="next" rows="2" required placeholder="Example: recall the articles without notes">${esc(a.next||'')}</textarea></label>
 <label>Reminder date <input name="date" type="date" value="${esc(a.date||'')}"></label>
 <label>Status<select name="status"><option ${a.status!=='Completed'?'selected':''}>Pending</option><option ${a.status==='Completed'?'selected':''}>Completed</option></select></label>
 <button type="submit">Save action</button></form>`);
 dlg.querySelector('#p48-action-form').onsubmit=async ev=>{ev.preventDefault();const f=new FormData(ev.target),n=structuredClone(state());n.actions??={};n.actions[id]={reason:String(f.get('reason')),correction:String(f.get('correction')||'').trim(),next:String(f.get('next')||'').trim(),date:String(f.get('date')||''),status:String(f.get('status')),updated:S.now()};try{await commit(n);dlg.close()}catch(e){alert('Could not save action. '+e.message)}};
}
function auditPage(){
 const src=state().source,plan=Dashboard47.plan(data),a=src?M.audit(src.rows,plan):null;
 return `<div class="p48-card"><h2>Schedule & syllabus audit</h2><p>Import a CSV exported from your source schedule. Required headers are code, subject, topic, date. Dates use YYYY-MM-DD. Optional headers are test and test date.</p>
 <p>The audit compares exact topic codes and highlights wording, date, test number and test-date differences. Check wording differences manually. Your plan is never modified by the audit.</p>
 ${button('template','Download blank CSV template')}
 <label>Source schedule CSV<input id="p48-csv" type="file" accept=".csv,text/csv"></label><p id="p48-audit-msg" role="status"></p>
 ${src?`<p>Source · ${esc(src.name)} · ${src.rows.length} rows</p>${button('remove-source','Remove imported source')}`:''}
 ${a&&!a.hasPlan?'<p>Set up a spaced revision plan first.</p>':''}
 ${a&&a.hasPlan?`<div class="p48-grid">${[['Source rows',a.total],['Matched codes',a.matched.length],['Missing from plan',a.missing.length],['Extra in plan',a.extra.length],['Duplicate codes',a.duplicates.length],['Duplicate topics',a.topicDuplicates.length],['Differences',a.differences.length]].map(([k,v])=>`<div><small>${k}</small><b>${v}</b></div>`).join('')}</div>
 <details open><summary>Missing from plan · ${a.missing.length}</summary>${a.missing.map(x=>`<p>${esc(x.code)} · ${esc(x.subject)} · ${esc(x.topic)} · ${esc(x.date)}</p>`).join('')||'<p>None.</p>'}</details>
 <details><summary>Differences · ${a.differences.length}</summary>${a.differences.map(x=>`<p><b>${esc(x.source.code)}</b> · ${esc(x.diff.join(' | '))}<br><small>Source: ${esc(x.source.topic)}<br>Plan: ${esc(x.plan.title)}</small></p>`).join('')||'<p>None.</p>'}</details>
 <details><summary>Duplicate codes · ${a.duplicates.length}</summary>${a.duplicates.map(x=>`<p>${esc(x.where)} · ${esc(x.code)} · ${x.count} occurrences</p>`).join('')||'<p>None.</p>'}</details>
 <details><summary>Exact duplicate topics · ${a.topicDuplicates.length}</summary>${a.topicDuplicates.map(x=>`<p>${esc(x.where)} · ${esc(x.subject)} · ${esc(x.topic)} · ${x.count} occurrences</p>`).join('')||'<p>None.</p>'}</details>
 <details><summary>Days with more than two subjects · ${a.crowded.length}</summary><p>Review these against your preferred workload. This does not automatically change the plan.</p>${a.crowded.map(x=>`<p>${esc(x.date)} · ${esc(x.subjects.join(', '))}</p>`).join('')||'<p>None.</p>'}</details>
 <details><summary>Extra plan topics · ${a.extra.length}</summary>${a.extra.map(x=>`<p>${esc(x.id)} · ${esc(x.subject)} · ${esc(x.title)}</p>`).join('')||'<p>None.</p>'}</details>`:''}</div>`;
}
function monthlyPage(){
 const thisMonth=M.month(data,month),prev=month+'-01',last=S.plus(prev,-1).slice(0,7),prior=M.month(data,last),pct=x=>x.n?Math.round(100*x.correct/x.n)+'%':'—';
 const row=(label,a,b)=>`<tr><th>${esc(label)}</th><td>${esc(a)}</td><td>${esc(b)}</td></tr>`;
 return `<div class="p48-card"><h2>Monthly performance review</h2><label>Month<input type="month" id="p48-month" value="${esc(month)}"></label><div class="p48-scroll"><table><thead><tr><th>Measure</th><th>${esc(month)}</th><th>${esc(last)}</th></tr></thead><tbody>
 ${row('Study time',time(thisMonth.minutes),time(prior.minutes))}${row('Questions attempted',thisMonth.n,prior.n)}${row('Practice accuracy',pct(thisMonth),pct(prior))}${row('Tests completed',thisMonth.attempts.length,prior.attempts.length)}${row('Checkpoints scheduled',thisMonth.scheduled,prior.scheduled)}${row('Checkpoints completed',thisMonth.completed,prior.completed)}</tbody></table></div>
 <h3>Weakest topics this month</h3>${thisMonth.weak.map(x=>`<p>${esc(x.subject)} · ${esc(x.topic)} · ${Math.round(100*x.c/x.n)}% · ${x.n} attempts</p>`).join('')||'<p>No topic has three recorded answers yet.</p>'}
 <p>Current backlog · ${thisMonth.overdueNow}. Historical backlog is not reconstructed. Scheduled uses current due dates; completed uses actual completion dates. Practice accuracy includes separately entered revision logs.</p></div>`;
}
function trackPage(){
 const items=(state().track||[]).slice().sort((a,b)=>b.date.localeCompare(a.date)),totals=type=>items.filter(x=>x.type===type);
 return `<div class="p48-card"><div class="p48-head"><div><h2>CSAT & current affairs</h2><p>Log your own practice and study. Existing mock results remain in Performance Lab. These entries do not add time to Study Hours; log it there separately if needed.</p></div>${button('add-track','+ Add entry')}</div>
 <div class="p48-grid">${['CSAT','Current affairs'].map(t=>{let v=totals(t);return `<div><small>${t}</small><b>${v.length} entries</b><span>${time(v.reduce((n,x)=>n+(+x.minutes||0),0))} · ${v.reduce((n,x)=>n+(+x.attempted||0),0)} questions</span></div>`}).join('')}</div>
 ${items.map(x=>`<article class="p48-row"><div><b>${esc(x.type)} · ${esc(x.topic)}</b><small>${esc(x.date)} · ${time(+x.minutes||0)}${x.attempted?' · '+x.correct+'/'+x.attempted+' correct':''}</small><p>${esc(x.notes||'')}</p></div><div>${button('edit-track','Edit',x.id)} ${button('delete-track','Delete',x.id)}</div></article>`).join('')||'<p>No entries yet.</p>'}</div>`;
}
function trackForm(id=''){
 const x=(state().track||[]).find(t=>t.id===id)||{type:'CSAT',date:S.now(),topic:'',minutes:0,attempted:0,correct:0,notes:''};
 modal(`<h2>${id?'Edit':'Add'} study entry</h2><form id="p48-track-form"><label>Area<select name="type"><option ${x.type==='CSAT'?'selected':''}>CSAT</option><option ${x.type==='Current affairs'?'selected':''}>Current affairs</option></select></label>
 <label>Date<input name="date" type="date" required value="${esc(x.date)}"></label><label>Topic<input name="topic" required maxlength="180" value="${esc(x.topic)}"></label>
 <label>Minutes<input name="minutes" type="number" min="0" max="1440" step="1" required value="${+x.minutes||0}"></label>
 <label>Questions attempted<input name="attempted" type="number" min="0" step="1" required value="${+x.attempted||0}"></label>
 <label>Correct<input name="correct" type="number" min="0" step="1" required value="${+x.correct||0}"></label><label>Notes<textarea name="notes" rows="3">${esc(x.notes||'')}</textarea></label><p id="p48-track-error" role="alert"></p><button type="submit">Save entry</button></form>`);
 dlg.querySelector('#p48-track-form').onsubmit=async ev=>{
  ev.preventDefault();let f=new FormData(ev.target),n=structuredClone(state()),attempted=+f.get('attempted'),correct=+f.get('correct'),minutes=+f.get('minutes'),date=String(f.get('date')),topic=String(f.get('topic')).trim();
  if(!topic||correct>attempted||[attempted,correct,minutes].some(v=>!Number.isInteger(v)||v<0)||minutes>1440||!/^\d{4}-\d{2}-\d{2}$/.test(date)||date>S.now()){dlg.querySelector('#p48-track-error').textContent='Check the date and counts. Correct cannot exceed attempted.';return}
  n.track??=[];const item={id:id||uid(),type:String(f.get('type')),date,topic,minutes,attempted,correct,notes:String(f.get('notes')||'').trim()};if(id){const i=n.track.findIndex(t=>t.id===id);if(i<0)return;n.track[i]=item}else n.track.push(item);
  try{await commit(n);dlg.close()}catch(e){dlg.querySelector('#p48-track-error').textContent=e.message}
 };
}
function draw(){
 root.innerHTML=`<div class="p48-head"><div><div class="p48-kicker">YOUR STUDY WORKSPACE</div><h1>Preparation tools</h1><p>Turn your test analysis and study schedule into practical next steps.</p></div></div>
 <div class="p48-tabs">${[['actions','Corrective actions'],['audit','Schedule audit'],['monthly','Monthly review'],['track','CSAT & current affairs']].map(([k,v])=>`<button type="button" data-p48="view" data-key="${k}" aria-pressed="${view===k}">${v}</button>`).join('')}</div>
 ${view==='actions'?actionsPage():view==='audit'?auditPage():view==='monthly'?monthlyPage():trackPage()}`;
}
root.addEventListener('change',async ev=>{
 if(ev.target.id==='p48-month'&&/^20\d\d-\d\d$/.test(ev.target.value)){month=ev.target.value;draw();return}
 if(ev.target.id==='p48-csv'){
  const file=ev.target.files[0],msg=$('p48-audit-msg');if(!file)return;
  try{if(file.size>2_000_000)throw Error('Use a CSV under 2 MB.');const rows=M.parseCSV(await file.text()),next=structuredClone(state());next.source={name:file.name,rows};await commit(next);draw()}catch(e){msg.textContent=e.message}
 }
});
document.addEventListener('click',async ev=>{
 const b=ev.target.closest('[data-p48]');if(!b)return;const a=b.dataset.p48,k=b.dataset.key;
 try{
  if(a==='close'){dlg.close();return}
  if(a==='copy'){const field=$('p48-prompt');try{await navigator.clipboard.writeText(field.value);b.textContent='Copied'}catch(_){field.focus();field.select();b.textContent='Press Ctrl+C or Cmd+C'}return}
  if(a==='open'){openTools('actions');return}
  if(a==='actions'){openTools('actions');return}
  if(a==='view'){view=k;draw();return}
  if(a==='template'){const blob=new Blob(['code,subject,topic,date,test,test date\r\n'],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='schedule-audit-template.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return}
  if(a==='checkpoint'){checkpoint(k);return}
  if(a==='edit-action'){actionForm(k);return}
  if(a==='add-track'||a==='edit-track'){trackForm(a==='edit-track'?k:'');return}
  if(a==='delete-track'){if(!confirm('Delete this study entry?'))return;const n=structuredClone(state());n.track=n.track.filter(x=>x.id!==k);await commit(n);draw();return}
  if(a==='remove-source'){if(!confirm('Remove the imported audit source? Your study plan stays unchanged.'))return;const n=structuredClone(state());n.source=null;await commit(n);draw();return}
 }catch(e){alert('Could not complete that action. '+e.message)}
});
const old=render;
render=function(...args){const out=old.apply(this,args);if(tab==='preparationTools')draw();if(tab==='dashboard'){const host=$('dashboard');$('p48-launch')?.remove();const card=document.createElement('div');card.id='p48-launch';card.className='p48-launch p48-card';card.innerHTML='<div><b>Preparation tools</b><small>Corrective actions · schedule audit · monthly review · CSAT & current affairs</small></div>'+button('open','Open tools →');const ref=host.querySelector('#d47-daily');if(ref)ref.after(card);else host.append(card)}return out};
})();
