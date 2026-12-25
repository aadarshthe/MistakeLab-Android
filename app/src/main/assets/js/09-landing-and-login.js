
(()=>{const gate=document.getElementById('cloudGate'),home=document.getElementById('ml33Landing'),login=document.getElementById('ml33LoginView');
window.ml33View=function(view,focus=false){const isLogin=view==='login';home.hidden=isLogin;login.hidden=!isLogin;gate.scrollTop=0;if(focus&&isLogin)document.getElementById('cloudEmail').focus();};
for(const el of gate.querySelectorAll('[data-ml33-login]'))el.addEventListener('click',()=>window.ml33View('login',false));
for(const el of gate.querySelectorAll('[data-ml33-scroll]'))el.addEventListener('click',()=>document.getElementById(el.dataset.ml33Scroll).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}));
for(const id of ['ml33Back','ml33BackLink'])document.getElementById(id).addEventListener('click',()=>window.ml33View('home'));
document.getElementById('cloudLogin').addEventListener('click',()=>window.ml33View('login'),true);
document.getElementById('ml33ShowPassword').addEventListener('change',e=>{document.getElementById('cloudPassword').type=e.target.checked?'text':'password'});
for(const id of ['cloudEmail','cloudPassword'])document.getElementById(id).addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();document.getElementById('cloudIn').click();}});
})();

