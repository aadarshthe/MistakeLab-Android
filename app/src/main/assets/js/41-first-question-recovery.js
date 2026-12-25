/* Recover a missing first question after a repeated exam-booklet cover notice. */
(() => {
'use strict';
const old=uQuestions;
uQuestions=function(raw,count){
 const out=old(raw,count);if(out.has(1))return out;
 const s=uClean(raw),cover=/DO\s+NOT\s+OPEN\s+THIS\s+TEST\s+BOOKLET\s+UNTIL\s+YOU\s+ARE\s+TOLD\s+TO\s+DO\s+SO/gi;
 const notices=[...s.matchAll(cover)];if(notices.length<2)return out;
 const start=notices.at(-1).index+notices.at(-1)[0].length,after=s.slice(start);
 const head=after.match(/^\s*(?:Q(?:uestion)?\s*\.?\s*)?1\s*[.):\-]\s*/im);
 if(!head)return out;
 const body=after.slice(head.index+head[0].length),d=body.match(/(?:^|\n)\s*(?:\(\s*d\s*\)|d\s*[).:]|\[\s*d\s*\])\s*/i);
 if(!d||d.index>20000)return out;
 const tail=body.slice(d.index+d[0].length),next=tail.match(/^\s*(?:Q(?:uestion)?\s*\.?\s*)?2\s*[.):\-]\s*/im);
 if(!next||next.index>10000)return out;
 const piece=body.slice(0,d.index+d[0].length+next.index),q=uOptions(piece);
 if(q&&q.text.length>=40&&q.opts.every(x=>x.length>0))out.set(1,{n:1,...q});
 return out;
};
})();
