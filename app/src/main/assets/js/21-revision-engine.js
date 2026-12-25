// Date-only arithmetic. A topic's start date counts as Day 1.
const Study35 = (() => {
  const start = '2026-12-21', exam = '2027-05-23';
  const iso = new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Kolkata'});
  const now = () => iso.format(new Date());
  const ms = day => Date.parse(day+'T00:00:00Z');
  const plus = (day,n) => new Date(ms(day)+86400000*n).toISOString().slice(0,10);
  const distance = (first,last) => (ms(last)-ms(first))/86400000;
  const weekday = day => new Date(ms(day)).getUTCDay();
  const grand = Array.from({length:5},(_,i)=>plus('2027-04-04',7*i));
  const subjects = [...new Set(PNP35.topics.map(t=>t.subject))];
  const steps = {
    1:['Study & take the test',0],2:['Quick recall without notes',5],
    3:['Closed-book recall',15],5:['Key facts & concepts',10],
    7:['Retry errors & PYQs',15],15:['Short notes & weak areas',20],
    30:['Retention test & revision',20],45:['Consolidate short notes',75],
    60:['Mixed MCQs & PYQs',75],90:['Subject test & error analysis',105]
  };
  const days = p => p.extra ? [1,2,3,5,7,15,30] : [1,3,5,7,15,30];
  const valid = day => typeof day==='string' && /^20\d\d-\d\d-\d\d$/.test(day) &&
    Number.isFinite(ms(day)) && plus(day,0)===day && day<exam;
  function empty(day=start,extra=false) {
    return {start:day,extra,rows:[],done:{},retry:{},blocks:{},mocks:false};
  }
  function available(p,day,subject) {
    const group=p.rows.filter(r=>r.day===day);
    return (p.master || (group.length<2 && !group.some(r=>r.subject===subject))) && !(p.mocks && grand.includes(day));
  }
  function nextSlot(p,day,subject,skipSunday=true) {
    while(day<exam && ((skipSunday && !weekday(day)) || !available(p,day,subject))) day=plus(day,1);
    return day;
  }
  function insert(p,t,day){
    if(!valid(day)) throw Error('The series would run past 22 May 2027. Choose an earlier start or fewer topics.');
    if(!t.custom && !available(p,day,t.subject)) throw Error('That day already has this subject, two study blocks or a grand test. Pick another day.');
    p.rows.push({id:t.id,subject:t.subject,title:t.title,day,...(t.custom?{custom:true}:{})});
    p.start=p.start<day?p.start:day;
  }
  function preset(includeEarlier=true,extra=false) {
    const p=empty(start,extra);
    p.mocks=true;
    for(const t of PNP35.topics.filter(x=>x.date>=start)) insert(p,t,t.date);
    if(includeEarlier){
      let cursor=start;
      for(const t of PNP35.topics.filter(x=>x.date<start)){
        cursor=nextSlot(p,cursor,t.subject);
        insert(p,t,cursor);
        cursor=plus(cursor,1);
      }
    }
    return p;
  }
  function master() {
    const p=empty('2026-12-21');p.mocks=true;p.master=true;
    p.rows=PNP35.topics.map(t=>({id:t.id,subject:t.subject,title:Master36[t.id].title,day:Master36[t.id].date}));
    return p;
  }
  const byDay=(a,b)=>a.date.localeCompare(b.date)||a.stage-b.stage;
  function list(p) {
    const tasks=[], ends=new Map();
    function add(key,subject,title,stage,date,minutes,id=''){
      if(date>=exam)return;
      const retry=p.retry[key];
      tasks.push({key,subject,title,stage,original:date,date:valid(retry)?retry:date,minutes,id,done:p.done[key]||''});
    }
    for(const r of p.rows){
      for(const n of days(p))add(r.id+'-'+n,r.subject,r.title,n,plus(r.day,n-1),steps[n][1],r.id);
      const last=plus(r.day,29);
      ends.set(r.subject,[last,ends.get(r.subject)||''].sort().pop());
    }
    for(const [s,end] of ends) for(const n of [45,60,90]){
      add('subject-'+s+'-'+n,s,steps[n][0],n,plus(end,n-30),steps[n][1]);
    }
    if(p.mocks) grand.forEach((date,i)=> {
      if(date<p.start)return;
      ['GS Paper I','CSAT Paper II','Test analysis'].forEach((name,j)=>
        add('grand-'+i+'-'+j,'FLT '+(i+1),name,0,date,120));
    });
    return tasks.sort(byDay);
  }
  const total=items=>items.reduce((sum,t)=>sum+t.minutes,0);
  function dayPlan(p,date,tasks=list(p)) {
    const due=tasks.filter(t=>t.date===date);
    const papers=due.filter(t=>!t.stage);
    const focus=due.filter(t=>t.stage===1);
    const reviews=due.filter(t=>t.stage>1);
    const weekly=p.mocks && PNP35.weekly[date];
    const reserve=date>='2027-03-01'&&date<='2027-03-07';
    const active=date>=p.start && date<exam;
    const budget=active?600:0;
    const fixed=total(reviews)+total(papers);
    const spare=Math.max(0,budget-fixed);
    const daily=Math.min(30,spare);
    const remaining=spare-daily;
    const ids=[...new Set(focus.map(t=>t.subject))];
    const rotation=['GS','Polity','Economy','Geography','Science & Technology','Modern History','Environment'];
    const ideas=[rotation[weekday(date)],'CSAT','Current Affairs','GS'];
    if(!papers.length && active) {
      while(focus.length<2){
        const i=focus.length, key='block-'+date+'-'+i;
        const saved=p.blocks[key];
        const subject=saved&&!ids.includes(saved)?saved:
          (i===1&&!ids.includes('CSAT')?'CSAT':ideas.find(x=>!ids.includes(x)));
        ids.push(subject);
        const title=weekly&&subject==='GS'?'Weekly mock · '+weekly:
          reserve?'Catch up on weak areas':subject==='CSAT'?'Comprehension & aptitude':
          weekday(date)===0?'Timed practice & analysis':'PYQs & weak-area review';
        focus.push({key,subject,title,date,done:p.done[key],block:true,minutes:0});
      }
    }
    const groups=[...new Set(focus.map(t=>t.subject))];
    const alloc=focus.map(t=>{
      const g=groups.indexOf(t.subject), count=focus.filter(x=>x.subject===t.subject);
      const groupMinutes=Math.floor(remaining/groups.length)+(g<remaining%groups.length?1:0);
      const index=count.indexOf(t);
      return {...t,minutes:Math.floor(groupMinutes/count.length)+(index<groupMinutes%count.length?1:0)};
    });
    const extras=[];
    function extra(name,minutes,title) {
      const key=name+'-'+date;
      if(minutes)extras.push({subject:'Review',title,minutes,key,date,done:p.done[key],block:true});
    }
    if(!focus.length)extra('buffer',remaining,'Backlog, corrections & rest buffer');
    extra('brief',daily,'Current affairs & daily recall');
    return {items:[...alloc,...papers,...reviews,...extras],reviews,weekly,reserve,over:Math.max(0,fixed-budget)};
  }
  function clearKeys(p,keys) {
    for(const k of keys){delete p.done[k];delete p.retry[k];}
  }
  function remove(p,r) {
    const old=list(p);
    p.rows=p.rows.filter(t=>t.id!==r.id);
    const current=new Map(list(p).map(t=>[t.key,t.original]));
    clearKeys(p,old.filter(t=>current.get(t.key)!==t.original).map(t=>t.key));
  }
  function streak(p) {
    const dates=new Set(Object.values(p.done));
    let day=now(),n=0;
    if(!dates.has(day))day=plus(day,-1);
    while(dates.has(day)){n++;day=plus(day,-1);}
    return n;
  }
  return {master,start,exam,now,plus,distance,weekday,grand,subjects,steps,days,valid,empty,insert,nextSlot,preset,list,dayPlan,total,clearKeys,remove,streak};
})();
