const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'..'),nodes={},listeners={},formEvents={};
const form={elements:{},addEventListener:(e,f)=>formEvents[e]=f};
function element(id=''){return {id,innerHTML:'',value:'',textContent:'',prepend(e){nodes[e.id]=e},querySelector(s){if(s==='form')return form;return null},scrollIntoView(){this.scrolled=true}}}
for(const id of ['exam','testname','importkind','importpaper','provider','importstatus','text-quiz-status','preview'])nodes[id]=element(id);
const c=vm.createContext({console,nodes,document:{createElement:()=>element(),addEventListener:(e,f)=>listeners[e]=f}});
vm.runInContext(`let active=null,pending=null;const $=id=>nodes[id];function drawExam(){}function uid(){return 'test-id'}function standardMarks(p){return p==='CSAT'?2.5:2}function standardPenalty(p){return p==='CSAT'?.83/2.5:.66/2}function previewImport(){nodes.preview.rendered=true}function esc(s){return String(s??'').replace(/[&<>"]/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[x]))}`,c);
const source=fs.readFileSync(path.join(root,'js/13-pdf-extraction-parsers.js'),'utf8').split('\n').filter(x=>/^function (uClean|uHeads|uOptions|uQuestions|uSolutions)\(/.test(x)).join('\n');
for(const script of [source,fs.readFileSync(path.join(root,'js/38-text-quiz-parser.js'),'utf8'),fs.readFileSync(path.join(root,'js/39-text-quiz-ui.js'),'utf8')])vm.runInContext(script,c);
vm.runInContext('drawExam()',c);assert.match(nodes['text-quiz-import'].innerHTML,/Paste questions/);
for(const [key,value] of Object.entries({title:'My Polity',kind:'Weekly',paper:'CSAT',subject:'Polity',provider:'Personal',count:'1',questions:'1. Question?\n(a) Yes\n(b) No\n(c) Maybe\n(d) None',solutions:'1. B'}))form.elements[key]={value};
formEvents.submit({preventDefault(){}});
assert.equal(vm.runInContext('pending.qs.length',c),1);assert.equal(vm.runInContext('pending.qs[0].key',c),1);
assert.equal(vm.runInContext('pending.name',c),'My Polity');assert.equal(vm.runInContext('pending.marks',c),2.5);assert.equal(nodes.importkind.value,'Weekly');assert.equal(nodes.preview.rendered,true);assert.equal(nodes.preview.scrolled,true);
console.log('PASS text form creates review draft with selected metadata and CSAT marks');
