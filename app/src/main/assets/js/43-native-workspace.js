/* Read-only presentation adapter. IndexedDB and the existing workspace remain the only data authority. */
(function () {
  'use strict';
  const actions = Object.freeze({
    plan:'dailyPlanner', tests:'exam', stats:'insights', more:'all',
    account:'account', search:'search', add:'custom', revision:'spaced',
    backlog:'backlogTracker', mistakes:'mistakes', practice:'smart',
    workload:'execution', reports:'reports', queue:'revision',
    mocks:'mocks', subject:'subjectperf', strategy:'strategy',
    tools:'preparationTools', backup:'files'
  });
  function model() {
    const S=Study35,M=Dashboard47, now=S.now(), all=M.tasks(data);
    const goal=M.goal(data),weekStart=S.plus(now,-((S.weekday(now)+6)%7));
    function tasksAt(day, unfinishedOnly) {
      return all.filter(t=>t.date===day&&(!unfinishedOnly||!t.done))
        .sort((a,b)=>Number(!!a.done)-Number(!!b.done)||M.priority(a)-M.priority(b))
        .slice(0,12).map(t=>({key:String(t.key), title:String(t.title),subject:String(t.subject),
            stage:t.stage,done:Boolean(t.done)}));
    }
    const quote=document.querySelector('.ml28-quote-text');
    return {
      date:now, daysLeft:Math.max(0,Math.round((Date.parse(S.exam)-Date.parse(now))/86400000)),
      dark:document.body.classList.contains('dark'),
      minutes:Math.floor(M.studyMinutes(data,now)),goal:goal,
      newCount:all.filter(t=>t.date===now&&t.stage===1&&!t.done).length,
      revisions:all.filter(t=>t.date===now&&t.stage>1&&!t.done).length,
      overdue:all.filter(t=>t.date<now&&!t.done).length,
      week:Array.from({length:7},(_,i)=>{const day=S.plus(weekStart,i);return {date:day,minutes:Math.floor(M.studyMinutes(data,day))};}),
      tasks:[tasksAt(S.plus(now,-1),true),tasksAt(now,false),tasksAt(S.plus(now,1),false)],
      workload:Array.from({length:14},(_,i)=>{const day=S.plus(now,i),w=M.work(data,day,all);return {date:day,minutes:w.total,band:w.band};}),
      quote:quote?.textContent?.trim()||'',quoteSource:document.querySelector('.ml28-quote-source')?.textContent?.trim()||''
    };
  }
  function eligible() {
    return Boolean(window.__mlLocalReady && tab==='dashboard' &&
      document.getElementById('cloudGate')?.classList.contains('cloud-hidden') &&
      !document.querySelector('dialog[open]') &&
      !document.getElementById('dashboard')?.classList.contains('m-full') && !active);
  }
  function snapshot() {
    try { return JSON.stringify(eligible()?model():null); } catch (_) { return 'null'; }
  }
  function click(selector) {
    const item=document.querySelector(selector);
    if(!item||item.disabled) return false;
    item.click();return true;
  }
  function checkpointAction(action,key) {
    const task=Dashboard47.tasks(data).find(t=>String(t.key)===key);
    if(!task)return false;
    const button=document.createElement('button');
    button.dataset.d47=action;
    button.dataset.key=key;
    document.body.append(button);
    button.click();
    button.remove();
    return true;
  }
  // Only fixed, existing UI actions or IDs selected from the existing task model.
  function dispatch(action,key='') {
    try {
      if(!eligible()) return false;
      if(action==='log'||action==='goal'||action==='history')
        return click('#m-home [data-hours="'+action+'"]');
      if(action==='day') {
        if(!/^\d{4}-\d{2}-\d{2}$/.test(key))return false;
        const allowed=[...model().week,...model().workload].some(x=>x.date===key);
        if(!allowed)return false;
        show('execution');
        const button=document.createElement('button');
        button.dataset.d47='date';button.dataset.key=key;
        document.body.append(button);button.click();button.remove();
        return true;
      }
      if(action==='task') {show('dailyPlanner');return true;}
      if(action==='toggle'||action==='study')return checkpointAction(action==='toggle'?'tick':'study',key);
      if(!Object.prototype.hasOwnProperty.call(actions,action))return false;
      const route=actions[action];
      if(['all','account','search','custom','reports'].includes(route)){
        const selector=route==='account'?'#m-head':route==='all'?'#m-dock':'#m-home';
        return click(selector+' [data-m="'+route+'"]');
      }
      show(route);
      return true;
    } catch (_) {return false;}
  }
  window.MistakeLabNative=Object.freeze({snapshot,dispatch});
})();
