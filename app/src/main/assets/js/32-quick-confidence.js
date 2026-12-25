/* One-tap confidence controls for every timed test mode. */
(() => {
'use strict';
const levels=[
 {value:'High',label:'Confident',key:'1'},
 {value:'Medium',label:'Medium',key:'2'},
 {value:'Low',label:'Low',key:'3'},
 {value:'Guess',label:'Guessed',key:'4'},
 {value:'Random',label:'Random',key:'5'},
 {value:'',label:'Not rated',key:'0'}
];
function canonical(v){return ({Confident:'High',Guessed:'Guess'})[v]??v??''}
window.ml46Confidence=function(a,i){
 const value=canonical(a.confidence[i]);
 return `<fieldset class="ml46-confidence"><legend>Confidence</legend>
 <div class="ml46-options">${levels.map(l=>`<button type="button" data-ml46-confidence="${l.value}" aria-pressed="${value===l.value}" title="Shortcut ${l.key}"><kbd>${l.key}</kbd> ${l.label}</button>`).join('')}</div></fieldset>`;
};
function select(value){
 if(!active||tab!=='exam')return;
 const root=$('exam').querySelector('.ml46-confidence');if(!root)return;
 if(value)active.confidence[idx]=value;else delete active.confidence[idx];
 root.querySelectorAll('[data-ml46-confidence]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.ml46Confidence===value)));
 persistLive();
}
document.addEventListener('click',ev=>{
 const b=ev.target.closest('[data-ml46-confidence]');if(b)select(b.dataset.ml46Confidence);
});
document.addEventListener('keydown',ev=>{
 if(!active||tab!=='exam'||ev.repeat||ev.ctrlKey||ev.metaKey||ev.altKey||ev.shiftKey||
  ev.target.closest('input,textarea,select,[contenteditable=true],dialog')||document.querySelector('dialog[open]'))return;
 const level=levels.find(l=>l.key===ev.key);if(!level||!$('exam').querySelector('.ml46-confidence'))return;
 ev.preventDefault();select(level.value);
});
})();
