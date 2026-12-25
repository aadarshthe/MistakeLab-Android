/* Parsing pasted quiz text. Missing and conflicting answers remain unverified. */
const TextQuiz50=(()=>{
'use strict';
function clean(s){return uClean(String(s||'').replace(/\*\*/g,'').replace(/^\s*#{1,6}\s*(?:Question|Q)\s*(\d{1,3})\s*$/gim,'Q$1.').replace(/\\\s*$/gm,'').replace(/\r/g,'').replace(/[\u200b-\u200f\ufeff]+/g,' ').replace(/^\s*Prelims Navigator Program\s*$/gim,'').replace(/^\s*Full Length Test\s*-\s*\d+\s*\([^\n]*\)\s*$/gim,''))}
function answerMap(text){
 const s=clean(text), parsed=uSolutions(s,300),out=new Map(parsed.out),conflicts=new Set(parsed.conflicts);
 function put(n,k){if(n<1||n>300)return;const prev=out.get(n);if(prev&&prev.key!==k)conflicts.add(n);else if(!prev)out.set(n,{key:k})}
 // Numbered compact keys, including lines such as 1. D or 1-D  2-B.
 const key=/(?:^|\n|\s)(?:Q(?:uestion)?\s*\.?\s*)?(\d{1,3})\s*[.):\-]\s*\(?([A-D])\)?(?=\s*(?:$|\n|(?:Q(?:uestion)?\s*\.?\s*)?\d{1,3}\s*[.):\-]))/gim;
 for(const m of s.matchAll(key))put(+m[1],'ABCD'.indexOf(m[2].toUpperCase()));
 for(const m of s.matchAll(/^\s*(?:Q\s*)?(\d{1,3})\s+([A-D])\s*$/gim))put(+m[1],'ABCD'.indexOf(m[2].toUpperCase()));
 return {out,conflicts};
}
function parse(questionText,solutionText,expected,subject){
 const qText=clean(questionText),sText=clean(solutionText);
 if(!qText&&!sText)throw Error('Paste questions and answers or solutions first.');
 if((qText.length+sText.length)>2000000)throw Error('Text is too long. Split it into smaller tests.');
 const requested=expected!==''&&expected!=null?Number(expected):null;
 if(requested!==null&&(!Number.isInteger(requested)||requested<1||requested>300))throw Error('Expected question count must be between 1 and 300.');
 const q1=qText?uQuestions(qText,requested||300):new Map(),q2=sText?uQuestions(sText,requested||300):new Map();
 const a1=answerMap(qText),a2=answerMap(sText);
 if(!q1.size&&!q2.size)throw Error('No questions with A–D options were found. Put each numbered question and its options on separate lines.');
 let count;
 if(expected!==''&&expected!=null){count=Number(expected);if(!Number.isInteger(count)||count<1||count>300)throw Error('Expected question count must be between 1 and 300.')}
 else {
  const explicit=[...qText.matchAll(/^\s*Q(?:uestion)?\s*\.?\s*(\d{1,3})\s*[.):\-]/gim),...sText.matchAll(/^\s*Q(?:uestion)?\s*\.?\s*(\d{1,3})\s*[.):\-]/gim)].map(m=>+m[1]).filter(n=>n>=1&&n<=300);
  count=q1.size?Math.max(...q1.keys(),...explicit):explicit.length?Math.max(...explicit):Math.max(...q2.keys());
 }
 const above=requested===null?[]:[...new Set([...qText.matchAll(/^\s*Q(?:uestion)?\s*\.?\s*(\d{1,3})\s*[.):\-]\s*[^\s]/gim),...sText.matchAll(/^\s*Q(?:uestion)?\s*\.?\s*(\d{1,3})\s*[.):\-]\s*[^\s]/gim)].map(m=>+m[1]).filter(n=>n>count))];
 if(above.length)throw Error('Question numbers exceed the expected count: '+above.join(', ')+'. Increase the count or correct the text.');
 const conflicts=new Set([...a1.conflicts,...a2.conflicts]),qs=[];
 const useSolutionQuestions=q2.size>q1.size;
 for(let n=1;n<=count;n++){
  const qa=q1.get(n),qb=q2.get(n),sa=a1.out.get(n),sb=a2.out.get(n);
  if(sa&&sb&&sa.key!==sb.key)conflicts.add(n);
  const q=useSolutionQuestions?(qb||qa):(qa||qb),sol=sb||sa,answer=conflicts.has(n)?-1:(sol?.key??-1);
  qs.push({n,text:q?.text||'',opts:q?.opts||['','','',''],key:answer,
   subject:(sb?.subject||sa?.subject||subject||'Unclassified').trim()||'Unclassified',
   chapter:(sb?.chapter||sa?.chapter||'Unclassified').trim()||'Unclassified',
   topic:(sb?.topic||sa?.topic||'Unclassified — review').trim()||'Unclassified — review',
   tag:sb?.tag||sa?.tag||'Unclassified',level:sb?.level||sa?.level||'Unknown',
   explanation:sb?.explanation||sa?.explanation||''});
 }
 return {qs,count,questionCount:qs.filter(q=>q.text&&q.opts.every(Boolean)).length,
  answerCount:qs.filter(q=>q.key>=0).length,questionSource:useSolutionQuestions?'solutions':'questions',conflicts:[...conflicts].filter(n=>n<=count).sort((a,b)=>a-b)};
}
return {parse,answerMap,clean};
})();
