const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const nodes={},events={},adds={},fakeForm={onsubmit:null};
function element(id=''){return {id,innerHTML:'',className:'',open:false,dataset:{},after(x){nodes[x.id]=x},append(x){nodes[x.id]=x},remove(){delete nodes[this.id]},querySelector(s){if(s==='#p48-recall'||s==='#p48-action-form'||s==='#p48-track-form')return fakeForm;return null},querySelectorAll(){return []},insertAdjacentHTML(pos,html){this.lastInserted=html},showModal(){this.open=true},close(){this.open=false},addEventListener(k,fn){adds[k]=fn}}}
nodes.main=element('main');nodes.exam=element('exam');nodes.first=element('first');nodes.exam.querySelector=s=>s===':scope > .panel'?nodes.first:null;nodes.dashboard=element('dashboard');nodes.dashboard.querySelector=()=>null;
const document={body:element('body'),createElement:()=>element(),querySelector:s=>s==='main'?nodes.main:null,addEventListener:(k,fn)=>{events[k]=fn}};
class FormDataStub{constructor(x){this.f=x}get(k){return this.f[k]??null}has(k){return k in this.f}}
const c=vm.createContext({Intl,Date,console,structuredClone,document,window:{},FormData:FormDataStub,navigator:{},setTimeout:()=>0,alert:x=>{throw Error(x)},confirm:()=>true,nodes});
for(const f of ['20-pnp-calendar.js','21-revision-engine.js','24-master-schedule.js','33-dashboard-model.js','35-preparation-model.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..','js',f),'utf8'),c);
vm.runInContext(`Study35.now=()=> '2026-12-24';let data={plan35:Study35.empty('2026-12-22'),attempts:[],mistakes:[]};Study35.insert(data.plan35,{id:'p',subject:'Polity',title:'Rights',custom:true},'2026-12-22');const $=id=>nodes[id];function esc(s){return String(s??'').replace(/[&<>"]/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[x]))}const tabs={},navIcons={};let tab='dashboard';function viewAttempt(){}function show(x){tab=x;render()}async function save(){}function render(){}function uid(){return 'new'}`,c);
vm.runInContext(fs.readFileSync(path.join(__dirname,'..','js','36-preparation-tools.js'),'utf8'),c);
vm.runInContext('render()',c);
assert.match(nodes['p48-launch'].innerHTML,/Preparation tools/);
async function click(action,key=''){await events.click({target:{closest:()=>({dataset:{p48:action,key}})}})}
(async()=>{
 await click('open');assert.match(nodes.preparationTools.innerHTML,/Corrective actions/);
 await click('view','audit');assert.match(nodes.preparationTools.innerHTML,/schedule CSV/);
 await click('view','monthly');assert.match(nodes.preparationTools.innerHTML,/Monthly performance/);
 await click('view','track');assert.match(nodes.preparationTools.innerHTML,/Current affairs/);
 await click('add-track');
 await fakeForm.onsubmit({preventDefault(){},target:{type:'CSAT',date:'2026-12-24',topic:'Comprehension',minutes:'40',attempted:'10',correct:'7',notes:'practice'}});
 assert.equal(vm.runInContext('data.prep48.track[0].correct',c),7);
 await click('checkpoint','p-3');assert.match(nodes['p48-dialog'].innerHTML,/Close notes/);
 await fakeForm.onsubmit({preventDefault(){},target:{notes:'Recall attempt',complete:'on'}});
 assert.equal(vm.runInContext("data.prep48.recalls['p-3'].notes",c),'Recall attempt');
 assert.equal(vm.runInContext("data.plan35.done['p-3']",c),'2026-12-24');
 vm.runInContext("data.attempts.push({id:'a',marks:2,penalty:.33,rows:[{status:'Wrong',subject:'Polity',topic:'Rights',confidence:'High'}]});viewAttempt('a')",c);
 assert.match(nodes.first.lastInserted,/Wrong and confident/);
 console.log('PASS preparation tabs, CSAT entry, checkpoint recall and test diagnosis rendering');
})().catch(e=>{console.error(e);process.exit(1)});
