const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const c=vm.createContext({Intl,Date,console});
for(const f of ['20-pnp-calendar.js','21-revision-engine.js','24-master-schedule.js','33-dashboard-model.js','35-preparation-model.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..','js',f),'utf8'),c);
vm.runInContext("this.S=Study35;this.M=Preparation48;Study35.now=()=> '2026-12-24'",c);
const {S,M}=c,source=M.parseCSV('code,subject,topic,date,test,test date\r\nP1,Polity,"Rights, duties",2026-12-22,1,2026-11-16\r\nP2,Economy,Inflation,2026-12-23,,\r\n');
assert.equal(source.length,2);assert.equal(source[0].topic,'Rights, duties');
assert.throws(()=>M.parseCSV('code,subject,topic,date\nP1,Polity,x,not-date'));
const p=S.empty('2026-12-22');
S.insert(p,{id:'P1',subject:'Polity',title:'Rights, duties',custom:true},'2026-12-23');
S.insert(p,{id:'P3',subject:'Polity',title:'Extra',custom:true},'2026-12-24');
let a=M.audit(source,p);
assert.equal(a.total,2);assert.equal(a.missing.length,1);assert.equal(a.extra.length,1);assert.ok(a.differences[0].diff.some(x=>x.includes('D1')));
assert.equal(S.list(p).find(t=>t.key==='P1-1').date,'2026-12-23');
a=M.audit([...source,source[0]],p);assert.equal(a.duplicates.length,1);
const d=M.diagnosis({marks:2,penalty:.33,rows:[
 {subject:'Polity',topic:'Rights',status:'Correct',confidence:'Guess'},
 {subject:'Polity',topic:'Rights',status:'Wrong',confidence:'High'},
 {subject:'Economy',topic:'GDP',status:'Skipped',confidence:''}
]});
assert.equal(d.attempted,2);assert.equal(d.wrong,1);assert.equal(d.skipped,1);assert.equal(d.confidentWrong,1);assert.equal(d.correctGuess,1);assert.equal(d.negative,.66);
const data={plan35:p,hours41:{manual:[{date:'2026-12-22',minutes:60}]},tools40:{sessions:[{date:'2026-12-24',seconds:1200}]},attempts:[{date:'2026-12-23',rows:[{status:'Correct',subject:'Polity',topic:'Rights'},{status:'Wrong',subject:'Polity',topic:'Rights'}]}],execution36:{logs:[{date:'2026-12-24',attempted:4,correct:2}]}};
const m=M.month(data,'2026-12');assert.equal(m.minutes,80);assert.equal(m.n,6);assert.equal(m.correct,3);assert.equal(m.attempts.length,1);
console.log('PASS schedule CSV validation and audit, test diagnosis, monthly calculations');
