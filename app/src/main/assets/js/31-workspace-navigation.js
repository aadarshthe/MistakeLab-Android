(() => {
'use strict';
const nav=$('nav'), toolbar=document.createElement('div');
toolbar.id='workspace-toolbar';toolbar.className='wn-toolbar';
toolbar.innerHTML=`<button type="button" class="wn-icon" id="wn-menu" aria-label="Toggle navigation" aria-controls="nav" aria-expanded="false"></button>
 <div class="wn-history"><button type="button" class="wn-icon" id="wn-back" aria-label="Back"></button><button type="button" class="wn-icon" id="wn-forward" aria-label="Forward"></button></div>
 <div class="wn-search"><label for="wn-query" class="wn-search-icon"></label><input id="wn-query" type="search" placeholder="Search sections…" autocomplete="off" aria-controls="wn-results"><kbd>⌘ / Ctrl K</kbd><div id="wn-results" hidden></div></div>
 <span class="wn-location" id="wn-location"></span>`;
document.body.prepend(toolbar);
const icon=(path)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
$('wn-menu').innerHTML=icon('<path d="M4 6h16M4 12h16M4 18h16"/>');
$('wn-back').innerHTML=icon('<path d="m12 5-7 7 7 7M5 12h15"/>');
$('wn-forward').innerHTML=icon('<path d="m12 5 7 7-7 7M19 12H4"/>');
toolbar.querySelector('.wn-search-icon').innerHTML=icon('<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>');
const groups=[
 ['Study workspace',['dailyPlanner','spaced','execution','backlogTracker','revision','preparationTools']],
 ['Tests & practice',['mocks','exam','smart','mistakes']],
 ['Analytics',['insights','subjectperf','strategy']],
 ['Resources',['files']]
];
let expanded=new Set(['Study workspace']), lastActive='', signature='', past=[], future=[], navigating=false, drawer=false;
const shade=document.createElement('button');shade.type='button';shade.id='wn-shade';shade.className='wn-shade';shade.setAttribute('aria-label','Close navigation');shade.hidden=true;document.body.append(shade);
function setDrawer(on){
 drawer=on;document.body.classList.toggle('wn-drawer',on);shade.hidden=!on;
 $('wn-menu').setAttribute('aria-expanded',String(window.innerWidth>900?!on:on));
}
function link(k){
 return `<button type="button" class="wn-link ${tab===k?'active':''}" data-wn-tab="${esc(k)}" ${tab===k?'aria-current="page"':''}>${icon(navIcons[k]||navIcons.dashboard)}<span>${esc(tabs[k])}</span></button>`;
}
function drawNav(){
 const available=Object.keys(tabs), used=new Set(['dashboard']);
 const list=groups.map(([name,keys])=>[name,keys.filter(k=>available.includes(k))]);
 for(const [,keys] of list)keys.forEach(k=>used.add(k));
 const other=available.filter(k=>!used.has(k));if(other.length)list.push(['More',other]);
 if(tab!==lastActive){
  const activeGroup=list.find(([,keys])=>keys.includes(tab));if(activeGroup)expanded.add(activeGroup[0]);
  lastActive=tab;
 }
 nav.setAttribute('aria-label','Workspace navigation');
 $('wn-location').textContent=tabs[tab]||'Workspace';
 $('wn-back').disabled=!past.length;$('wn-forward').disabled=!future.length;
 const nextSignature=JSON.stringify([Object.entries(tabs),tab,[...expanded]]);
 if(signature===nextSignature&&nav.querySelector('.wn-brand'))return;
 signature=nextSignature;const scroll=nav.scrollTop;
 nav.innerHTML=`<a class="wn-brand" href="#dashboard" aria-label="MistakeLab Prelims workspace dashboard"><img src="assets/mistake-mark.webp" alt=""><span>MistakeLab<span class="wn-dot">.</span></span></a>
 <div class="wn-links">${tabs.dashboard?link('dashboard'):''}${list.filter(([,keys])=>keys.length).map(([name,keys],i)=>
 `<div class="wn-group"><button type="button" class="wn-group-toggle" data-wn-group="${esc(name)}" aria-expanded="${expanded.has(name)}" aria-controls="wn-group-${i}">${icon('<path d="M4 4h7v7H4zM14 4h6v7h-6zM4 14h7v6H4zM14 14h6v6h-6z"/>')}<span>${esc(name)}</span><span class="wn-chevron">${icon('<path d="m6 9 6 6 6-6"/>')}</span></button>
 <div class="wn-children" id="wn-group-${i}" ${expanded.has(name)?'':'hidden'}>${keys.map(link).join('')}</div></div>`).join('')}</div>
 <div class="wn-foot">UPSC PRELIMS 2027 <span>Workspace</span></div>`;
 nav.scrollTop=scroll;
}
const originalShow=show;
show=function(t){
 if(!Object.hasOwn(tabs,t))return;
 if(t!==tab&&!navigating){past.push(tab);future=[]}
 const out=originalShow(t);setDrawer(false);closeSearch();return out;
};
const originalRender=render;
render=function(...args){const out=originalRender.apply(this,args);drawNav();return out};
nav.addEventListener('click',ev=>{
 const brand=ev.target.closest('.wn-brand');
 if(brand){ev.preventDefault();show('dashboard');window.scrollTo(0,0);return;}
 const group=ev.target.closest('[data-wn-group]');
 if(group){
  const n=group.dataset.wnGroup,child=$(group.getAttribute('aria-controls'));
  if(expanded.has(n))expanded.delete(n);else expanded.add(n);
  group.setAttribute('aria-expanded',String(expanded.has(n)));child.hidden=!expanded.has(n);return;
 }
 const b=ev.target.closest('[data-wn-tab]');if(b)show(b.dataset.wnTab);
});
function travel(back){
 const from=back?past:future,to=back?future:past;if(!from.length)return;
 const dest=from.pop();to.push(tab);navigating=true;try{show(dest)}finally{navigating=false}
}
$('wn-back').onclick=()=>travel(true);$('wn-forward').onclick=()=>travel(false);
$('wn-menu').onclick=()=>setDrawer(!drawer);shade.onclick=()=>setDrawer(false);
const query=$('wn-query'),results=$('wn-results');
function closeSearch(){results.hidden=true;query.value=''}
function search(){
 const q=query.value.trim().toLowerCase();if(!q){results.hidden=true;return}
 const matches=Object.entries(tabs).filter(([k,v])=>v.toLowerCase().includes(q));
 results.innerHTML=matches.map(([k,v])=>`<button type="button" data-wn-result="${esc(k)}">${icon(navIcons[k]||navIcons.dashboard)}${esc(v)}</button>`).join('')||'<p>No matching sections.</p>';
 results.hidden=false;
}
query.addEventListener('input',search);
query.addEventListener('keydown',ev=>{if(ev.key==='Enter'&&!results.hidden){const first=results.querySelector('button');if(first){ev.preventDefault();show(first.dataset.wnResult);query.blur()}}});
results.addEventListener('click',ev=>{const b=ev.target.closest('[data-wn-result]');if(b){show(b.dataset.wnResult);query.blur()}});
document.addEventListener('click',ev=>{if(!ev.target.closest('.wn-search'))closeSearch()});
document.addEventListener('keydown',ev=>{
 if((ev.metaKey||ev.ctrlKey)&&ev.key.toLowerCase()==='k'){ev.preventDefault();query.focus()}
 if(ev.key==='Escape'){closeSearch();setDrawer(false);query.blur()}
});
window.addEventListener('resize',()=>setDrawer(false));
setDrawer(false);
const check=document.createElement('button');check.type='button';check.className='alt';check.id='ml-sync-check';check.textContent='Check sync';document.getElementById('cloudBar').append(check);
const dialog=document.createElement('dialog');dialog.id='ml-sync-dialog';
dialog.innerHTML=`<h2>Live sync check</h2><p>Sign in first. This checks your session and workspace read access. Optionally test private storage with a temporary file that is deleted afterward.</p>
 <label><input type="checkbox" id="ml-sync-storage"> Test private storage upload and download</label>
 <p id="ml-sync-results" role="status" aria-live="polite"></p>
 <div class="actions"><button type="button" id="ml-sync-run">Run live check</button><button type="button" class="alt" id="ml-sync-close">Close</button></div>`;
document.body.append(dialog);
check.onclick=()=>{document.getElementById('ml-sync-results').textContent='';dialog.showModal()};
document.getElementById('ml-sync-run').onclick=()=>window.mlCheckSync?.();
document.getElementById('ml-sync-close').onclick=()=>dialog.close();
drawNav();
})();
