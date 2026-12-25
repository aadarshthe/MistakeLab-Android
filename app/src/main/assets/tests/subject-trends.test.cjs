const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const ctx=vm.createContext({console});
vm.runInContext("function hierarchy(q){return {subject:String(q.subject||'Unclassified').split(/\\s+-\\s+/)[0]}}",ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname,'..','js','37-subject-trends.js'),'utf8'),ctx);
vm.runInContext('this.trend=SubjectTrend49',ctx);
const t=ctx.trend,attempts=[
 {name:'Mixed',date:'2026-12-01',rows:[{subject:'Polity',status:'Correct'},{subject:'Polity',status:'Wrong'},{subject:'Economy',status:'Skipped'}]},
 {name:'Economy',date:'2026-12-02',rows:[{subject:'Economy',status:'Correct'}]},
 {name:'Polity',date:'2026-12-03',rows:[{subject:'Polity',status:'Correct'},{subject:'Polity',status:'Skipped'}]}
];
const all=t.series(attempts),polity=all.lines.find(x=>x.name==='Polity'),economy=all.lines.find(x=>x.name==='Economy');
assert.equal(all.labels.length,3);
assert.notEqual(polity.color,economy.color);
assert.equal(polity.points.length,2);
assert.equal(polity.points[0].p,50);assert.equal(polity.points[1].index,2);
assert.equal(economy.points[0].p,0);assert.equal(economy.points[1].p,100);
const single=t.series(attempts,'Polity');assert.equal(single.labels.length,2);assert.equal(single.lines.length,1);assert.equal(single.lines[0].color,polity.color);
assert.equal(t.series([]).lines.length,0);
assert.equal(t.series(Array.from({length:20},(_,i)=>({date:'2026-12-'+String(i+1).padStart(2,'0'),rows:[{subject:'Polity',status:'Correct'}]}))).labels.length,15);
const strange=t.series([{rows:[{subject:'__proto__',status:'Correct'},{subject:'Constructor',status:'Wrong'}]}]);assert.equal(strange.lines.length,2);assert.notEqual(strange.lines[0].color,strange.lines[1].color);
console.log('PASS separate subject series, skipped denominator, missing data, filter colors, 15-attempt limit and custom labels');
