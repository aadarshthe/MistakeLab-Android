const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const c=vm.createContext({Intl,Date});
for(const f of ['20-pnp-calendar.js','21-revision-engine.js','24-master-schedule.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../js',f),'utf8'),c);
vm.runInContext('this.S=Study35;this.M=Master36;this.C=PNP35',c);
const {S,M,C}=c,p=S.master(),ts=S.list(p);
assert.equal(p.rows.length,108);
assert.equal(p.rows.find(r=>r.id==='P1').day,'2026-12-22');
assert.equal(p.rows.find(r=>r.id==='P18').day,'2027-01-08');
assert.equal(p.rows.find(r=>r.id==='E13').day,'2026-12-21');
assert.equal(p.rows.find(r=>r.id==='E12').day,'2026-12-27');
assert.equal(ts.find(t=>t.key==='P18-30').date,'2027-02-06');
assert.equal(ts.find(t=>t.key==='subject-Economy-45').date,'2027-02-09');
assert.equal(ts.find(t=>t.key==='subject-Polity-90').date,'2027-04-07');
for(const r of p.rows){
 assert.ok(M[r.id].title);assert.equal(ts.find(t=>t.key===r.id+'-3').date,S.plus(r.day,2));
}
for(let d=p.start;d<S.exam;d=S.plus(d,1))assert.equal(S.total(S.dayPlan(p,d,ts).items),600,d);
assert.equal(S.dayPlan(p,'2026-12-22',ts).items.filter(t=>t.stage===1).length,4);
p.retry['P1-3']='2026-12-26';
assert.equal(S.list(p).find(t=>t.key==='P1-5').date,'2026-12-26');
assert.equal(S.list(p).find(t=>t.key==='P1-3').date,'2026-12-26');
console.log('PASS master dates, 108 topics, subject milestones, daily budgets and independent rescheduling');
