const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
let listener;
const trendNode={innerHTML:''},picker={addEventListener:(event,cb)=>listener=cb};
const section={innerHTML:'',querySelector:s=>s==='#ml26-subject-select'?picker:trendNode};
const host={children:[],replaceChildren(){this.children=[]},append(x){this.children.push(x)}};
const context=vm.createContext({console,Intl,Date,setInterval:()=>0,document:{createElement:()=>section,addEventListener:()=>{},hidden:false},window:{}});
vm.runInContext(`
 let data={attempts:[{name:'Mixed',date:'2026-12-01',rows:[{subject:'Polity',status:'Correct'},{subject:'Economy',status:'Wrong'}]},{name:'Polity quiz',date:'2026-12-02',rows:[{subject:'Polity',status:'Skipped'}]}]};
 let tab='subjectperf';function $(id){return id==='subjectperf'?globalThis.host:null}
 function render(){} function viewAttempt(){} function hierarchy(q){return {subject:q.subject}} function records(){return data.attempts.flatMap(a=>a.rows)} function fmt(){return '0:00'}
 function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
`,Object.assign(context,{host}));
for(const f of ['37-subject-trends.js','16-countdown-and-charts.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..','js',f),'utf8'),context);
vm.runInContext('render()',context);
assert.match(section.innerHTML,/Subject mastery over time/);
assert.match(section.innerHTML,/Subject colours/);
assert.match(section.innerHTML,/Economy/);
assert.match(section.innerHTML,/Polity/);
assert.match(section.innerHTML,/View chart data/);
listener({target:{value:'Polity'}});
assert.match(trendNode.innerHTML,/Polity/);
assert.doesNotMatch(trendNode.innerHTML,/>Economy</);
assert.match(trendNode.innerHTML,/1\/1/);
console.log('PASS chart rendering, legend, accessible data and subject filtering');
