(() => {
'use strict';
let draft={questions:'',solutions:'',title:'',subject:'',count:'',kind:'Daily',paper:'GS I',provider:''};
const previous=drawExam;
drawExam=function(...args){
 const result=previous.apply(this,args);if(active)return result;
 const host=$('exam'),panel=document.createElement('section');panel.id='text-quiz-import';panel.className='panel text-quiz-import';
 panel.innerHTML=`<div class="text-quiz-head"><div><span class="text-quiz-kicker">TEXT TO QUIZ</span><h2>Paste questions & solutions</h2><p>Paste both together, or use the two boxes. Review every question and answer before saving.</p></div></div>
 <form id="text-quiz-form"><div class="fields">
 <label>Quiz title<input name="title" maxlength="150" placeholder="Polity Weekly Test 1" value="${esc(draft.title)}"></label>
 <label>Test type<select name="kind">${['Daily','Weekly','Sectional','FLT','PYQ'].map(x=>`<option ${x===draft.kind?'selected':''}>${x}</option>`).join('')}</select></label>
 <label>Paper<select name="paper">${['GS I','CSAT'].map(x=>`<option ${x===draft.paper?'selected':''}>${x}</option>`).join('')}</select></label>
 <label>Subject <input name="subject" maxlength="150" placeholder="Polity" value="${esc(draft.subject)}"></label>
 <label>Institute <input name="provider" maxlength="150" placeholder="Optional" value="${esc(draft.provider)}"></label>
 <label>Expected questions <input name="count" type="number" min="1" max="300" placeholder="Optional · auto-detect" value="${esc(draft.count)}"></label></div>
 <label>Questions or combined text<textarea name="questions" rows="9" placeholder="1. Question&#10;(a) First option&#10;(b) Second option&#10;(c) Third option&#10;(d) Fourth option&#10;Answer: (b)">${esc(draft.questions)}</textarea></label>
 <label>Solutions or answer key <textarea name="solutions" rows="6" placeholder="Optional if answers are above. Example:&#10;1. B&#10;2. D&#10;Or paste numbered explanations.">${esc(draft.solutions)}</textarea></label>
 <p><small>Use English A–D options and question numbers. Missing or conflicting answers must be corrected in review. This tool does not establish answer accuracy.</small></p>
 <button type="submit">Convert text to quiz</button> <span id="text-quiz-status" role="status" aria-live="polite"></span>
 </form>`;
 host.prepend(panel);
 const form=panel.querySelector('form');
 function remember(){for(const k of Object.keys(draft))draft[k]=form.elements[k].value}
 form.addEventListener('input',remember);form.addEventListener('change',remember);
 form.addEventListener('submit',ev=>{
  ev.preventDefault();remember();
  const status=$('text-quiz-status');
  try{
   const result=TextQuiz50.parse(draft.questions,draft.solutions,draft.count,draft.subject);
   $('testname').value=draft.title.trim()||'Pasted text quiz';
   $('importkind').value=draft.kind;$('importpaper').value=draft.paper;$('provider').value=draft.provider.trim();
   pending={id:uid(),name:$('testname').value,duration:Math.ceil(result.count*1.2),marks:standardMarks(draft.paper),penalty:standardPenalty(draft.paper),qs:result.qs,files:[]};
   const missing=result.count-result.questionCount,missingAnswers=result.count-result.answerCount;
   const warning=result.conflicts.length?' Conflicting answers: '+result.conflicts.join(', ')+'.':'';
   $('importstatus').textContent=`Pasted text: ${result.questionCount}/${result.count} questions and ${result.answerCount}/${result.count} answers detected. ${missing} incomplete questions, ${missingAnswers} missing or conflicting answers.`+warning+' Questions primarily from '+result.questionSource+' text. Review content and answers before saving.';
   previewImport();
   status.textContent='Your draft is ready for review.';
   globalThis.mlReviewDraft?.();
   $('preview').scrollIntoView({behavior:'smooth',block:'start'});
  }catch(err){status.textContent=err.message}
 });
 return result;
};
})();
