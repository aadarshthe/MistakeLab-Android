const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const folder=path.join(__dirname,'../js');
function fixture(){
  const state={gate:true,modal:false,full:false,dark:true,clicks:[],routes:[]};
  const c=vm.createContext({Date,Intl,console,structuredClone,window:{__mlLocalReady:true},
    document:{
      body:{classList:{contains:()=>state.dark},append(){}},
      getElementById:id=>({classList:{contains:()=>id==='cloudGate'?state.gate:state.full}}),
      querySelector:s=>s==='dialog[open]'?(state.modal?{}:null):s.startsWith('.')?{textContent:'Test quote'}:{
        click(){state.clicks.push(s)},disabled:false
      },
      createElement:()=>({dataset:{},click(){state.clicks.push([this.dataset.d47,this.dataset.key])},remove(){}})
    },state});
  for(const f of ['20-pnp-calendar.js','21-revision-engine.js','24-master-schedule.js','33-dashboard-model.js'])
    vm.runInContext(fs.readFileSync(path.join(folder,f),'utf8'),c);
  vm.runInContext(`Study35.now=()=> '2026-12-25';
    let tab='dashboard',active=null;function show(t){state.routes.push(t);tab=t}
    let data={plan35:Study35.empty('2026-12-23'),attempts:[],hours41:{goal:660,manual:[{date:'2026-12-25',minutes:330}]}};
    Study35.insert(data.plan35,{id:'p1',subject:'Polity',title:'Rights',custom:true},'2026-12-23');
    Study35.insert(data.plan35,{id:'e1',subject:'Economy',title:'Budget',custom:true},'2026-12-25');`,c);
  vm.runInContext(fs.readFileSync(path.join(folder,'43-native-workspace.js'),'utf8'),c);
  const run=s=>vm.runInContext(s,c);
  return {state,run,snapshot:()=>JSON.parse(run('window.MistakeLabNative.snapshot()'))};
}
test('native snapshot uses actual existing data and does not mutate it',()=>{
 const {run,snapshot}=fixture(),before=run('JSON.stringify(data)'),s=snapshot();
 assert.equal(s.goal,660);assert.equal(s.minutes,330);assert.equal(s.date,'2026-12-25');
 assert.equal(s.newCount,1);assert.equal(s.revisions,1);assert.equal(s.overdue,1);
 assert.equal(s.tasks[1].length,2);assert.equal(s.week.length,7);assert.equal(s.workload.length,14);
 assert.equal(run('JSON.stringify(data)'),before);
});
test('login, dialog, active quiz and expanded classic view keep native overlay disabled',()=>{
 const {state,run,snapshot}=fixture();
 state.gate=false;assert.equal(snapshot(),null);
 state.gate=true;state.modal=true;assert.equal(snapshot(),null);
 assert.equal(run("window.MistakeLabNative.dispatch('log')"),false);
 state.modal=false;state.full=true;assert.equal(snapshot(),null);
 state.full=false;run('active={}');assert.equal(snapshot(),null);
 run('active=null;tab="exam"');assert.equal(snapshot(),null);
});
test('only explicit routes and actual checkpoint keys are accepted',()=>{
 const {state,run}=fixture();
 assert.equal(run("window.MistakeLabNative.dispatch('__proto__')"),false);
 assert.equal(run("window.MistakeLabNative.dispatch('toggle','not-real')"),false);
 assert.equal(run("window.MistakeLabNative.dispatch('toggle','p1-3')"),true);
 assert.deepEqual(state.clicks[0],['tick','p1-3']);
 assert.equal(run("window.MistakeLabNative.dispatch('study','e1-1')"),true);
 assert.deepEqual(state.clicks[1],['study','e1-1']);
 assert.equal(run("window.MistakeLabNative.dispatch('log')"),true);
 assert.equal(run("window.MistakeLabNative.dispatch('day','2027-10-30')"),false);
 assert.equal(run("window.MistakeLabNative.dispatch('day','2026-12-25')"),true);
 assert.deepEqual(state.routes,['execution']);
 assert.deepEqual(state.clicks.at(-1),['date','2026-12-25']);
});
