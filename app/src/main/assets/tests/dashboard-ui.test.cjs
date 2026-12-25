const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const handlers={},nodes={},store={};
function element(id=''){
 return {id,innerHTML:'',className:'',open:false,dataset:{},children:[],after(x){nodes[x.id]=x},prepend(x){nodes[x.id]=x},append(x){nodes[x.id]=x},remove(){delete nodes[this.id]},querySelector(){return null},querySelectorAll(){return []},showModal(){this.open=true},close(){this.open=false},click(){}};
}
nodes.dashboard=element('dashboard');
nodes.dashboard.querySelector=()=>null;
const document={body:element('body'),createElement:()=>element(),addEventListener:(name,fn)=>{handlers[name]=fn},querySelector:()=>null};
const c=vm.createContext({Intl,Date,console,structuredClone,document,window:{},setTimeout:()=>0,sessionStorage:{getItem:k=>store[k],setItem:(k,v)=>store[k]=v},alert:msg=>{throw Error(msg)},CSS:{escape:s=>s}});
for(const f of ['20-pnp-calendar.js','21-revision-engine.js','24-master-schedule.js','33-dashboard-model.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..','js',f),'utf8'),c);
vm.runInContext(`Study35.now=()=> '2026-12-24';
let data={plan35:Study35.empty('2026-12-22'),attempts:[],mistakes:[],hours41:{goal:660,manual:[]}};
Study35.insert(data.plan35,{id:'p',subject:'Polity',title:'Rights',custom:true},'2026-12-22');
const $=id=>globalThis.nodes[id];function esc(s){return String(s??'').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
let tab='dashboard';function wrongQueue(){return []}function show(t){tab=t}function startWrong(){}function score(){return 0}
async function save(){}function render(){}
`,Object.assign(c,{nodes}));
vm.runInContext(fs.readFileSync(path.join(__dirname,'..','js','34-dashboard-execution.js'),'utf8'),c);
vm.runInContext('render()',c);
assert.match(nodes['d47-next'].innerHTML,/YOUR NEXT ACTION/);
assert.match(nodes['d47-daily'].innerHTML,/Yesterday missed/);
assert.match(nodes['d47-insights'].innerHTML,/Monthly workload heatmap/);
async function action(name,key=''){await handlers.click({target:{closest:()=>({dataset:{d47:name,key}})}})}
(async()=>{
 await action('view','yesterday');assert.match(nodes['d47-daily'].innerHTML,/Yesterday missed/);
 await action('date','2026-12-24');assert.ok(nodes['d47-dialog'].open);assert.match(nodes['d47-dialog'].innerHTML,/Suggest redistribution/);
 const before=vm.runInContext("Study35.list(data.plan35).find(t=>t.key==='p-5').date",c);
 await action('move',JSON.stringify(['p-3','2026-12-26']));
 assert.equal(vm.runInContext("data.plan35.retry['p-3']",c),'2026-12-26');
 assert.equal(vm.runInContext("Study35.list(data.plan35).find(t=>t.key==='p-5').date",c),before);
 await action('weekly');assert.match(nodes['d47-dialog'].innerHTML,/Guess accuracy/);
 console.log('PASS dashboard rendering, date details, individual review move and weekly summary');
})().catch(e=>{console.error(e);process.exit(1)});
