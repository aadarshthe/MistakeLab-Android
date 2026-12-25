const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'..'),c=vm.createContext({Intl,Date,console});
for(const f of ['20-pnp-calendar.js','21-revision-engine.js','24-master-schedule.js','33-dashboard-model.js'])vm.runInContext(fs.readFileSync(path.join(root,'js',f),'utf8'),c);
vm.runInContext("this.S=Study35;this.M=Dashboard47;Study35.now=()=> '2026-12-24'",c);
const {S,M}=c,p=S.empty('2026-12-22');
S.insert(p,{id:'p',subject:'Polity',title:'Rights',custom:true},'2026-12-22');
S.insert(p,{id:'e',subject:'Economy',title:'Inflation',custom:true},'2026-12-24');
const d={plan35:p,hours41:{goal:660,manual:[{date:'2026-12-24',minutes:60}]},tools40:{sessions:[{date:'2026-12-24',seconds:1200}]}};
assert.equal(M.studyMinutes(d,'2026-12-24'),80);
assert.equal(M.goal(d),660);
const w=M.work(d,'2026-12-24');
assert.equal(w.fresh.length,1);assert.equal(w.reviews.length,1);
assert.equal(w.rev,15);assert.ok(w.total>=195);
const before=S.list(p).find(x=>x.key==='p-5').date;
p.retry['p-3']='2026-12-26';
assert.equal(S.list(p).find(x=>x.key==='p-5').date,before);
assert.equal(M.work(d,'2026-12-24').reviews.length,0);
assert.ok(M.work(d,'2026-12-26').reviews.some(t=>t.key==='p-3'));
d.attempts=[{date:'2026-12-24',name:'Practice',correct:2,total:3,marks:2,penalty:.33,rows:[
 {subject:'Polity',topic:'Rights',status:'Correct',confidence:'Guess'},
 {subject:'Polity',topic:'Rights',status:'Correct',confidence:'High'},
 {subject:'Polity',topic:'Rights',status:'Wrong',confidence:'Random'}
]}];
let x=M.topicStats(d).find(x=>x.topic==='Rights');
assert.equal(x.n,3);assert.equal(x.correct,2);assert.equal(x.correctGuesses,1);assert.equal(x.recall,50);
assert.equal(x.scheduled,1);assert.equal(x.completion,0);assert.equal(x.score,25);
p.done['p-1']='2026-12-22';
x=M.topicStats(d).find(x=>x.topic==='Rights');assert.equal(x.score,75);
const wk=M.weekly(d,'2026-12-24');assert.equal(wk.n,3);assert.equal(wk.correct,2);assert.equal(wk.guessN,2);assert.equal(wk.guessC,1);assert.equal(wk.hours,80);
assert.equal(M.work({...d,hours41:{goal:100,manual:[]}},'2026-12-24').band,'red');
assert.equal(M.goal({}),660);
assert.equal(M.topicStats({attempts:[]}).length,0);
console.log('PASS dashboard calculations, confidence weighting, backlog dates, weekly counts, study target and individual rescheduling');
