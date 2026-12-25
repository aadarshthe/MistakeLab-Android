(() => {
  'use strict';
  const S=Study35, syllabus=PNP35.topics, catalog=new Map(syllabus.map(t=>[t.id,t]));
  const root=document.createElement('section');
  root.id='spaced'; root.className='hide';
  document.querySelector('main').append(root);
  const order=Object.entries(tabs);
  for(const [k] of order)delete tabs[k];
  for(const [k,v] of order){
    tabs[k]=v;
    if(k==='revision')tabs.spaced='Spaced revision';
  }
  navIcons.spaced='<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 5 3 3 5-5"/>';
  const fmt=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',timeZone:'UTC'});
  const short=day=>fmt.format(new Date(day));
  const long=day=>new Date(day).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
  const time=m=>m<60?m+'m':Math.floor(m/60)+'h'+(m%60?' '+m%60+'m':'');
  const options=(items,sel)=>items.map(s=>`<option${s===sel?' selected':''}>${esc(s)}</option>`).join('');
  const btn=(act,label,id='',cls='alt')=>`<button type="button" class="${cls}" data-act="${act}" data-key="${esc(id)}">${esc(label)}</button>`;
  const subjects=[...S.subjects,'CSAT','Current Affairs','GS','Other'];
  const firstDay=()=>S.now()<S.start?S.start:S.now()>=S.exam?'2027-05-22':S.now();
  const open=(p)=>p && Array.isArray(p.rows) && S.valid(p.start) && p.rows.every(t=>S.valid(t.day));
  const allSubjects=p=>[...new Set([...subjects,...p.rows.map(r=>r.subject)])];
  const counter=items=>items.filter(t=>t.done).length;
  const missed=tasks=>tasks.filter(t=>!t.done&&t.date<S.now());
  const check=(t,label)=>`<input type="checkbox" class="sr-check" data-tick="${esc(t.key)}" aria-label="${esc(label)}" ${t.done?'checked':''}>`;
  let selected=firstDay(), view='day', filter='All subjects', note='', busy=false, seen, lastDay=S.now();
  let draft={topic:'',text:'',level:'Intermediate',audience:'UPSC study group',index:0,angle:0};
  function plan(){return open(data.plan35)?data.plan35:null;}
  function dashboard(){
    const p=plan(),t=p?S.list(p):[],work=p?S.dayPlan(p,S.now(),t).items:[];
    const msg=p?`${counter(work)} of ${work.length} today · ${missed(t).length} overdue · ${S.streak(p)} day streak`:'Plan two subjects a day and calculate your review dates.';
    $('sr-launch')?.remove();
    const launch=document.createElement('div');
    launch.id='sr-launch';
    launch.innerHTML=`<div><strong>Spaced revision</strong><span>${msg}</span></div><button>${p?'Open today':'Set up plan'} →</button>`;
    launch.querySelector('button').onclick=()=>{selected=firstDay();view='day';show('spaced');};
    const host=$('dashboard');
    const anchor=host.querySelector('#ml26-countdown')||host.firstElementChild;
    if(anchor)anchor.after(launch);else host.append(launch);
  }
  function intro(){
    return `<div class="sr-card sr-intro">
      <div class="sr-kicker">PNP 2027 &nbsp; / &nbsp; 21 DEC 2026 – 22 MAY 2027</div>
      <h2>Two subjects, ten hours a day</h2>
      <p>Choose the integrated master schedule or the earlier revision plan. Each new topic gets its own recall dates. The batch test date stays visible alongside your study date.</p>
      <div class="sr-path">${[1,3,5,7,15,30].map(n=>`<div><b>D${n}</b>${short(S.plus(S.start,n-1))}</div>`).join('')}</div>
      <label>Second study block<select id="sr-seed"><option value="master">Integrated master schedule · 22 Dec · 108 topics</option><option value="both">Polity P1 · Catch up on 30 earlier topics (108 total)</option><option value="remaining">CSAT practice · Start with the 78 remaining topics</option></select></label>
      <p class="sr-sub">The integrated plan starts Polity and Economy on 22 December. The earlier plan uses its original catch-up rules. No past work is marked complete.</p>
      <label class="sr-inline"><input id="sr-extra" type="checkbox"> Add a 5-minute D2 recall to each topic</label>
      <div class="sr-line">${btn('seed','Start selected plan','','')}${btn('new','Choose my own subjects')}</div>
    </div>`;
  }
  function taskRow(t,i){
    const r=catalog.get(t.id);
    const title=t.stage===1?'Study & test':t.stage?S.steps[t.stage][0]:t.title;
    const badge=t.stage?(t.id&&r?t.id+' · ':'')+'D'+t.stage:t.block?'Focus':'Mock';
    const late=t.date<S.now()&&!t.done;
    return `<div class="sr-task ${t.done?'sr-done':''}">
      <label class="sr-task-text">${check(t,t.subject+' '+badge+' '+t.title)}
        <span><span class="sr-kicker">${esc(t.subject)} &nbsp; / &nbsp; ${esc(badge)} ${late?' · Due '+short(t.date):''}</span>
        <strong>${esc(t.title)}</strong>
        <span class="sr-sub">${t.stage&&t.id?esc(title):''}${r&&t.stage===1?' · Batch test '+r.test+' on '+short(r.batch):''}${t.original&&t.original!==t.date?' · Moved from '+short(t.original):''}${t.done?' ✓ Completed '+short(t.done):''}</span></span>
      </label>
      <div class="sr-actions">${t.minutes?`<b>${time(t.minutes)}</b>`:''}
      ${t.id?btn('study','Study',t.id):''}${t.stage>0?'<button type="button" class="alt" data-p48="checkpoint" data-key="'+esc(t.key)+'">Revision activity</button>':''}
      ${t.stage>1&&!t.done&&t.date<=S.now()?btn('retry','Retry tomorrow',t.key):''}
      ${t.stage===1&&!t.done&&late?btn('move','Move D1',t.id):''}
      ${t.key.startsWith('block-')?btn('slot','Change',t.key):''}</div>
    </div>`;
  }
  function dayHTML(p,tasks){
    const d=selected, delta=S.distance(p.start,d);
    const {items,weekly,reserve,over,reviews}=S.dayPlan(p,d,tasks);
    const monday=S.plus(d,-((S.weekday(d)+6)%7));
    const mins=S.total(items.filter(t=>t.done));
    const label=delta<0?'Before start':d>=S.exam?'Plan ended':'Day '+(delta+1)+' · IST';
    const late=missed(tasks);
    const roll=Array.from({length:7},(_,i)=>{
      const day=S.plus(monday,i), due=tasks.filter(t=>t.date===day);
      return `<button type="button" data-act="date" data-key="${day}" class="alt ${day===d?'sr-on':''}" aria-pressed="${day===d}" ${!S.valid(day)?'disabled':''}><small>${['M','T','W','T','F','S','S'][i]}</small><b>${Number(day.slice(-2))}</b><small>${due.length?counter(due)+'/'+due.length:'–'}</small></button>`;
    }).join('');
    return `<div class="sr-card">
      <div class="sr-between"><div><div class="sr-kicker">${label}</div><h2>${long(d)}</h2></div>
       <div class="sr-line">${btn('prev','‹')}<input aria-label="Plan date" id="sr-date" type="date" min="2000-01-01" max="2027-05-22" value="${d}">${btn('next','›')}${btn('today','Today')}</div></div>
      <div class="sr-week">${roll}</div>
      <div class="sr-between"><b>${counter(items)} of ${items.length} complete</b><span class="sr-sub">${time(mins)} of ${time(S.total(items))} planned · ${time(S.total(reviews))} recall</span></div>
      <progress value="${counter(items)}" max="${items.length||1}"></progress>
      ${late.length?`<div class="sr-tip">${late.length} unfinished checkpoints from earlier days. ${btn('tab','Catch up','late')}</div>`:''}
      ${over?`<p role="alert">Reviews exceed the 10-hour budget by ${time(over)}. Move a review or a new topic before adding more work.</p>`:''}
      ${reserve?'<p>Reserve week · Prioritise the backlog before taking on new material.</p>':''}
      ${weekly?`<p>Sunday mock · ${esc(weekly)}. Leave time for error analysis.</p>`:''}
      ${items.map(taskRow).join('')||'<p>No sessions here. Pick a day within your plan.</p>'}
      <p class="sr-sub">Main subjects share the time left after short reviews and current affairs. The integrated plan can contain several topics per subject. Reviews can come from earlier subjects. Weekly counts show dated checkpoints only.</p>
    </div>${challenge(p,tasks)}`;
  }
  const angles=[
    'Draft three statements and make one hinge on an exception.',
    'Describe a policy change and ask what happens next.',
    'Give two similar concepts and ask which one fits an example.',
    'Set a cause-and-effect trap with an apparently plausible explanation.',
    'Present a disputed claim and ask what evidence would disprove it.',
    'Give four options and ask me to eliminate two before choosing one.'
  ];
  function challenge(p,tasks){
    const pool=tasks.filter(t=>t.id&&t.date===selected);
    const x=pool[0]||p.rows[0];
    if(!x)return '';
    return `<div class="sr-card sr-case"><div class="sr-kicker">Daily challenge</div>
      <h3>${esc(x.title)}</h3><p>Explain the main idea without notes, give one example and name one tempting wrong answer.</p>
      <div class="sr-line">${btn('case','Try a new scenario',x.id)}${btn('practice','Smart practice')}</div></div>`;
  }
  function matrix(p,tasks) {
    const names=[...new Set(p.rows.map(r=>r.subject))];
    if(!names.includes(filter))filter='All subjects';
    const visible=t=>filter==='All subjects'||filter===t.subject;
    const byKey=new Map(tasks.map(t=>[t.key,t]));
    const rows=p.rows.filter(visible).sort((a,b)=>a.day.localeCompare(b.day));
    const cell=(key,n)=>{
      const t=byKey.get(key);
      return t?`<label class="sr-cell ${t.done?'sr-ok':t.date<S.now()?'sr-late':''}">${check(t,t.title+' D'+n+' '+short(t.date))}${short(t.date)}${t.original!==t.date?' ↻':''}</label>`:'<span class="sr-sub">—</span>';
    };
    const series=rows.map(r=>{
      const t=catalog.get(r.id),count=S.days(p).filter(n=>p.done[r.id+'-'+n]).length;
      return `<article class="sr-topic"><div class="sr-between"><div><div class="sr-kicker">${esc(r.subject)} ${t?' / '+t.id+' · Batch test '+t.test+' on '+short(t.batch):''}</div>
      <strong>${esc(r.title)}</strong></div><span class="sr-sub">${count} done</span></div>
      <div class="sr-path">${S.days(p).map(n=>`<div><b>D${n}</b>${cell(r.id+'-'+n,n)}</div>`).join('')}</div>
      <div class="sr-actions">${btn('study','Study',r.id)}${btn('move','Change D1',r.id)}${btn('resetRow','Reset',r.id)}${btn('delete','Delete',r.id,'danger')}</div></article>`;
    }).join('');
    const groups=names.filter(s=>visible({subject:s})).map(s=>{
      const end=p.rows.filter(r=>r.subject===s).map(r=>S.plus(r.day,29)).sort().pop();
      return `<div class="sr-group"><strong>${esc(s)}</strong><small>Last D30 · ${short(end)}</small>
      <div class="sr-path">${[45,60,90].map(n=>`<div><b>D${n}</b>${cell('subject-'+s+'-'+n,n)}</div>`).join('')}</div></div>`;
    }).join('');
    return `<div class="sr-card"><div class="sr-between"><h2>${rows.length} topics</h2>
      <label>Filter by subject<select id="sr-filter">${options(['All subjects',...names],filter)}</select></label></div>
      <p class="sr-sub">D1 is the start. D3 is two calendar days later. A dash skips a date on or after 23 May 2027.</p>
      <details><summary>Subject consolidation · D45, D60, D90</summary><p>Count 15, 30 and 60 days from the last planned D30 in each subject.</p>${groups}</details>
      ${p.mocks?`<details><summary>Grand tests · 4 April to 2 May</summary>${tasks.filter(t=>!t.stage).map(t=>`<div class="sr-sub">${short(t.date)}</div>${taskRow(t)}`).join('')}</details>`:''}
      ${series||'<p>Add a topic to see its dates.</p>'}</div>`;
  }
  function backlog(tasks){
    const list=missed(tasks);
    return `<div class="sr-card"><h2>Catch up</h2>
      <p>Start with one missed checkpoint. If you forget a concept, try recalling it first, check your source and retry tomorrow. A retry moves only that checkpoint. Changing D1 recalculates the whole topic.</p>
      <p class="sr-sub">Only topic reviews, subject consolidation and grand tests carry over. Spare practice blocks stay on their original dates.</p>
      ${list.map(taskRow).join('')||'<b>No overdue checkpoints.</b>'}</div>`;
  }
  function promptText(){
    const d=draft;
    const text=Prompts35[d.index][1].replaceAll('[topic]',()=>d.topic||'[topic]').replaceAll('[level]',()=>d.level)
      .replaceAll('[audience]',()=>d.audience||'[audience]').replaceAll('[angle]',angles[d.angle%angles.length]);
    return text+'\n\nUse reliable UPSC sources. Distinguish facts from analysis, flag uncertainty and never invent a source, year or question.'+(d.text?'\n\nMy material\n'+d.text:'');
  }
  function prompts(){
    const d=draft;
    return `<div class="sr-card"><div class="sr-kicker">Recall before hints</div><h2>UPSC study prompts</h2>
    <div class="sr-fields"><label>Method<select id="sr-method">${Prompts35.map(([name],i)=>`<option value="${i}" ${i===d.index?'selected':''}>${esc(name)}</option>`).join('')}</select></label>
    <label>Topic<input id="sr-topic" placeholder="e.g. Money Bills" value="${esc(d.topic)}"></label>
    <label>Level<select id="sr-level">${options(['Beginner','Intermediate','Advanced'],d.level)}</select></label>
    <label>Audience<input id="sr-audience" value="${esc(d.audience)}"></label></div>
    <label>Explanation, notes or outline (optional)<textarea id="sr-text" rows="3" placeholder="Try answering from memory first.">${esc(d.text)}</textarea></label>
    <label>Ready to copy<textarea rows="7" id="sr-output" readonly>${esc(promptText())}</textarea></label>
    <div class="sr-line">${btn('copy','Copy prompt','','')}${btn('variant','New scenario')}${btn('clear','Clear text')}<span role="status" id="sr-copied"></span></div>
    <p>Paste the prompt into your preferred AI chat. Attach any map, article or diagram there. The draft stays in this tab and is excluded from backups and cloud sync.</p>
    <p class="sr-sub">Try first. Check facts against official sources and standard books. Keep personal information out of prompts.</p></div>`;
  }
  function settings(p){
    return `<div class="sr-card"><h2>Plan settings</h2>
    <label class="sr-inline"><input type="checkbox" id="sr-d2" ${p.extra?'checked':''}> Include optional D2 quick recall (5 minutes)</label>
    <p>Topic dates follow your Spaced Revision sheet. Short labels summarise the syllabus. Batch test numbers and dates follow PNP order, so some topics differ, especially Economy 17–18 and the History and Environment weeks. Sundays use the revision sheet.</p>
    <p class="sr-sub">Subject consolidation uses 75 minutes for D45 and D60, and 105 minutes for D90. The last study date is 22 May. Use the weekly buffer to repeat weak areas.</p>
    <div class="sr-line">${btn('reset','Reset progress')}${btn('erase','Delete plan','','danger')}</div>
    <p class="sr-sub">Reset clears checkmarks and retries. Delete removes the tracker plan so you can start again. Your tests, original revision queue and analytics stay intact.</p></div>`;
  }
  function draw(){
    const p=plan(), tasks=p?S.list(p):[], checkpoints=tasks.filter(t=>t.id);
    let html=`<div class="sr-between sr-title"><div><div class="sr-kicker">Study planner &nbsp; / &nbsp; Prelims 2027</div><h2>Spaced revision</h2></div>
      ${p?btn('new','+ Add subject or topic','',''):''}</div>
      <div class="sr-line sr-tabs">${[['day','Day plan'],...(p?[['matrix','Tracker'],['late','Catch up · '+missed(tasks).length]]:[]),['prompts','Study prompts'],...(p?[['settings','Settings']]:[])].map(([k,v])=>btn('tab',v,k,view===k?'':'alt')).join('')}</div>
      <div role="status" id="sr-message">${esc(note)}</div>`;
    if(p)html+=`<div class="sr-status"><span><b>${counter(checkpoints)} / ${checkpoints.length}</b> topic checks</span><span><b>${S.streak(p)}</b> day streak</span><span><b>10h</b> daily target</span></div>`;
    html+=view==='prompts'?prompts():!p?intro():view==='matrix'?matrix(p,tasks):view==='late'?backlog(tasks):view==='settings'?settings(p):dayHTML(p,tasks);
    const focus=document.activeElement?.dataset.tick;
    const expanded=[...root.querySelectorAll('details')].map(el=>el.open);
    root.innerHTML=html;
    root.querySelectorAll('details').forEach((el,i)=>el.open=!!expanded[i]);
    if(focus)[...root.querySelectorAll('[data-tick]')].find(el=>el.dataset.tick===focus)?.focus({preventScroll:true});
  }
  const modal=document.createElement('dialog');
  modal.id='sr-modal';
  document.body.append(modal);
  function editor(mode,key=''){
    const p=plan()||S.empty(firstDay());
    const row=p.rows.find(r=>r.id===key), slot=mode==='slot', move=mode==='move';
    const day=move?row.day:slot?selected:(selected>=S.now()?selected:firstDay());
    modal.innerHTML=`<form id="sr-form"><div class="sr-between"><h2>${slot?'Change practice block':move?'Change start date':'Start a subject'}</h2>${btn('cancel','Close')}</div>
      ${move?`<b>${esc(row.title)}</b>`:`<label>Subject<select id="sr-subject">${options(allSubjects(p),slot?p.blocks[key]:'Polity')}</select></label>`}
      ${!slot&&!move?`<label>What to schedule<select id="sr-unit"></select></label>
       <label id="sr-manual">Topic or chapter<input id="sr-custom" maxlength="130" placeholder="e.g. Fundamental rights"></label>`:''}
      ${slot?'':`<label>Day 1<input id="sr-start" type="date" required min="2000-01-01" max="2027-05-22" value="${day}"></label>
      <div class="sr-line">${btn('now','Start today')}${btn('free','Next free day')}</div>
      <div class="sr-sub" id="sr-preview"></div>`}
      <p id="sr-error" role="alert"></p><button type="submit">${slot?'Save block':move?'Recalculate dates':'Add to plan'}</button></form>`;
    const subject=()=>move?row.subject:$('sr-subject').value;
    const unit=()=> $('sr-unit')?.value;
    function units(){
      const choices=syllabus.filter(t=>t.subject===subject()&&!p.rows.some(r=>r.id===t.id));
      $('sr-unit').innerHTML=(choices.length?`<option value="all">All remaining topics (${choices.length})</option>`:'')+choices.map(t=>`<option value="${t.id}">${t.id} · ${esc(t.title)}</option>`).join('')+'<option value="custom">One custom topic</option>';
    }
    function preview(){
      const d=$('sr-start').value;
      if(!move)$('sr-manual').hidden=unit()!=='custom';
      $('sr-preview').textContent=S.valid(d)?S.days(p).map(n=>'D'+n+' · '+(S.plus(d,n-1)<S.exam?short(S.plus(d,n-1)):'skip')).join('   /   ')+(unit()==='all'?' — First topic shown. Later topics use the next free days, skipping Sundays.':''):'Choose a date before 23 May 2027.';
    }
    if(!move&&!slot){
      units(); $('sr-subject').onchange=()=>{units();preview();};
      $('sr-unit').onchange=preview;
    }
    if(!slot){preview();$('sr-start').oninput=preview;}
    modal.onclick=e=>{
      const act=e.target.dataset.act;
      if(act==='cancel')modal.close();
      if(act==='now'||act==='free'){
        const tmp={...p,rows:p.rows.filter(t=>t.id!==key)};
        $('sr-start').value=act==='now'?S.now():S.nextSlot(tmp,$('sr-start').value||firstDay(),subject(),false);
        preview();
      }
    };
    $('sr-form').onsubmit=async e=>{
      e.preventDefault();
      if(busy)return;
      try{
        const next=structuredClone(p);
        if(slot){
          const items=S.dayPlan(p,selected).items;
          if(items.some(t=>t.key!==key&&(t.block||t.stage===1)&&t.subject===subject()))throw Error('Choose a different second subject.');
          next.blocks[key]=subject();delete next.done[key];
        }else{
          let d=$('sr-start').value;
          const target=d;
          if(!plan())next.start=d;
          if(move){
            if(d===row.day){modal.close();return;}
            S.remove(next,row);
            S.insert(next,row,d);
            if(!confirm('Move this topic to '+short(d)+'? Its checks and retries will reset. Subject review dates will adjust if needed.'))return;
          }else{
            let items;
            if(unit()==='all')items=syllabus.filter(t=>t.subject===subject()&&!p.rows.some(r=>r.id===t.id));
            else if(unit()==='custom'){
              const title=$('sr-custom').value.trim();
              if(!title)throw Error('Enter the topic name.');
              items=[{id:uid(),subject:subject(),title}];
            }else items=[catalog.get(unit())];
            for(const [i,t] of items.entries()){
              if(i)d=S.nextSlot(next,S.plus(d,1),subject());
              S.insert(next,t,d);
            }
          }
          const newDates=new Map(S.list(next).map(t=>[t.key,t.original]));
          S.clearKeys(next,S.list(p).filter(t=>!t.id&&t.stage&&newDates.get(t.key)!==t.original).map(t=>t.key));
          const replaced=next.rows.filter(r=>!p.rows.some(a=>a.id===r.id&&a.day===r.day)).map(r=>'block-'+r.day+'-'+(next.rows.filter(a=>a.day===r.day).length-1));
          if(replaced.some(k=>next.done[k])&&!confirm('This replaces a completed practice block. Continue?'))return;
          S.clearKeys(next,replaced);
          selected=target;view='day';
        }
        modal.close();await commit(next,'Plan updated.');
      }catch(err){$('sr-error').textContent=err.message;}
    };
    modal.showModal();
  }
  async function commit(next,msg=''){
    if(busy)return;
    const prev=data.plan35;
    busy=true;root.inert=true;note=msg;
    try{
      if(next)data.plan35=next;else delete data.plan35;
      await save();
    }catch(e){
      data.plan35=prev;note='Could not save. '+e.message;draw();
    }finally{busy=false;root.inert=false;}
  }
  function tick(input){
    const p=structuredClone(plan()),key=input.dataset.tick;
    if(input.checked)p.done[key]=S.now();else delete p.done[key];
    return commit(p,input.checked?'Checked off · '+short(S.now()):'Check removed.');
  }
  root.addEventListener('change',e=>{
    const field=e.target;
    if(field.hasAttribute('data-tick'))return tick(field);
    if(field.id==='sr-date'&&S.valid(field.value)){selected=field.value;note='';draw();}
    if(field.id==='sr-filter'){filter=field.value;draw();}
    if(field.id==='sr-d2'){
      const p=structuredClone(plan());p.extra=field.checked;
      commit(p,p.extra?'D2 added.':'D2 hidden. Checks will return if you enable it again.');
    }
  });
  root.addEventListener('input',e=>{
    const field=e.target, name=field.id.slice(3);
    if(view!=='prompts')return;
    if(name==='method')draft.index=Number(field.value);
    if(['topic','level','text','audience'].includes(name))draft[name]=field.value;
    $('sr-output').value=promptText();$('sr-copied').textContent='';
  });
  root.addEventListener('click',async e=>{
    const b=e.target.closest('button[data-act]');
    if(!b||busy)return;
    const {act,key}=b.dataset,p=structuredClone(plan());
    const row=p?.rows.find(r=>r.id===key);
    note='';
    if(act==='tab'){view=key;}
    if(act==='seed'){
      const next=$('sr-seed').value==='master'?S.master():S.preset($('sr-seed').value==='both',$('sr-extra').checked);
      if($('sr-extra').checked)next.extra=true;
      selected=next.start;view='day';return commit(next);
    }
    if(['slot','move','new'].includes(act))return editor(act,key);
    if(act==='date')selected=key;
    if(act==='today')selected=firstDay();
    if(act==='prev'||act==='next'){
      const d=S.plus(selected,act==='prev'?-1:1);
      if(S.valid(d))selected=d;
    }
    if(act==='study'||act==='case'){
      if(draft.topic!==row.title)draft.text='';
      draft.topic=row.title;
      draft.index=act==='case'?13:0;
      draft.angle=(draft.angle+1)%angles.length;
      view='prompts';
    }
    if(act==='variant'){draft.index=13;draft.angle=(draft.angle+1)%angles.length;}
    if(act==='clear'){draft.text='';draft.topic='';}
    if(act==='copy'){
      const field=$('sr-output'),msg=$('sr-copied');
      try{await navigator.clipboard.writeText(field.value);msg.textContent='Copied';}
      catch{field.focus();field.select();msg.textContent='Selected · use Copy on your device';}
      return;
    }
    if(act==='practice')return show('smart');
    if(act==='retry'){
      const day=S.plus(S.now(),1);
      if(!S.valid(day)){note='No days left before Prelims. Try again today.';}
      else{
        p.retry[key]=day;
        return commit(p,'Moved to '+short(day)+'. Other reviews are unchanged.');
      }
    }
    if(act==='delete'||act==='resetRow'){
      if(!confirm((act==='delete'?'Delete this topic and its checks? Subject dates will adjust.':'Clear all checks and retries for this topic?')+'\n'+row.title))return;
      if(act==='delete')S.remove(p,row);
      else S.clearKeys(p,Object.keys(S.steps).map(n=>row.id+'-'+n));
      return commit(p,act==='delete'?'Topic deleted.':'Topic reset.');
    }
    if(act==='reset'){
      if(!confirm('Clear all tracker checks and retries? Your topics and start dates will stay.'))return;
      p.retry={};p.done={};return commit(p,'Tracker progress reset.');
    }
    if(act==='erase'){
      if(!confirm('Delete the entire spaced revision plan, including all topics and checks? Other MistakeLab data will stay.'))return;
      selected=firstDay();view='day';filter='All subjects';draft.topic='';draft.text='';return commit(null,'Plan deleted.');
    }
    draw();
    if(['tab','study','case'].includes(act))root.scrollIntoView({block:'start'});
  });
  const prior=render;
  render=function(){
    prior();
    if(seen!==data){
      seen=data;modal.close();draft.text='';draft.topic='';note='';view='day';filter='All subjects';selected=firstDay();
    }
    if(tab==='spaced')draw();
    if(tab==='dashboard')dashboard();
  };
  function refreshDay(){
    const day=S.now();
    if(day===lastDay)return;
    if(selected===lastDay)selected=firstDay();
    lastDay=day;
    if(tab==='spaced'&&view!=='prompts')draw();
    if(tab==='dashboard')dashboard();
  }
  document.addEventListener('visibilitychange',refreshDay);
  setInterval(refreshDay,30000);
  if(window.__mlLocalReady)show(tab);
})();
