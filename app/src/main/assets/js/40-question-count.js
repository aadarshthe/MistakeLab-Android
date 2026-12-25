/* Infer question counts from numbered questions and answer keys when a cover omits the count. */
const QuestionCount51=(()=>{
'use strict';
function prefix(map){
 let n=0;
 while(n<300&&map.has(n+1))n++;
 return n;
}
function determine(papers,solutions,manual,keyText=''){
 const entry=String(manual??'').trim();
 if(entry!==''){
  const n=Number(entry);if(!Number.isInteger(n)||n<1||n>300)throw Error('Expected question count must be between 1 and 300.');
  return {count:n,source:'entered manually'};
 }
 const ps=(papers||[]).filter(s=>typeof s==='string'),ss=(solutions||[]).filter(s=>typeof s==='string');
 const covers=ps.map(uClean);
 const declared=[];
 for(const s of covers){
  for(const m of s.matchAll(/\b(?:contains?|total(?:\s+number\s+of)?|number\s+of)\s*[:\-]?\s*(\d{1,3})\s*(?:items|questions)\b/gi)){
   const n=Number(m[1]);if(n>=1&&n<=300)declared.push(n);
  }
 }
 const unique=[...new Set(declared)];
 if(unique.length>1)throw Error('The paper states conflicting question counts. Enter the expected count.');
 if(unique.length===1)return {count:unique[0],source:'stated in question paper'};
 const qmaps=[...ps,...ss].map(s=>uQuestions(s,300)),amaps=ss.map(s=>uSolutions(s,300).out);
 if(keyText)amaps.push(v16Keys(keyText,300).keys);
 const q=Math.max(0,...qmaps.map(prefix)),a=Math.max(0,...amaps.map(prefix));
 const explicitHigh=Math.max(0,...[...ps,...ss].flatMap(s=>[...uClean(s).matchAll(/^\s*Q(?:uestion)?\s*\.?\s*(\d{1,3})\s*[.):\-]/gim)].map(m=>Number(m[1])).filter(n=>n<=300)));
 if(explicitHigh>Math.max(q,a)&&Math.max(q,a)>=3)throw Error('Detected question numbering beyond the inferred count. Enter the expected count after checking the source.');

 if(q>=3&&a>=3&&q!==a){
  // Permit a small number of missing parsed questions if the answer key covers them.
  const best=qmaps.reduce((best,m)=>Math.max(best,Array.from({length:a},(_,i)=>m.has(i+1)).filter(Boolean).length),0);
  if(a>q&&best>=Math.ceil(a*.8))return {count:a,source:'answer key, corroborated by parsed questions'};
  throw Error('Question numbers and answer keys suggest different counts ('+q+' and '+a+'). Enter the expected count.');
 }
 if(q>=3&&a>=3)return {count:q,source:'numbered questions and answer key'};
 if(q>=3)return {count:q,source:'consecutive numbered questions'};
 if(a>=3)return {count:a,source:'consecutive answer keys'};
 throw Error('Could not infer a reliable question count. Enter the expected count and retry.');
}
return {determine};
})();
