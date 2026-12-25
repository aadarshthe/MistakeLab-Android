
(() => {
'use strict';
const cfg=window.MISTAKELAB_CONFIG||{}, bucket='mistakelab-private';
let client=null, user=null, busy=false, dirty=false, rev=0, epoch=0, timer=null, conflict=false, ready=false, switching=false;
const origSave=save;
const empty=()=>({mocks:[],mistakes:[],files:[],tests:[],attempts:[]});
const idbGet=key=>new Promise((resolve,reject)=>{const r=db.transaction('state').objectStore('state').get(key);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
const idbPut=(key,value)=>new Promise((resolve,reject)=>{const tx=db.transaction('state','readwrite');tx.objectStore('state').put(value,key);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)});
const cacheKey=()=> 'cloud:'+user.id;
const say=(s)=>{document.getElementById('cloudStatus').textContent=s;document.getElementById('cloudMessage').textContent=s};
const gate=(on)=>{document.getElementById('cloudGate').classList.toggle('cloud-hidden',!on);document.querySelector('main').inert=on;document.querySelector('header').inert=on;for(const el of document.querySelectorAll('.wn-toolbar,body>footer,#wn-shade'))el.inert=on;document.documentElement.classList.remove('ml341-boot');};
const sessionBusy=()=>!!active || (typeof smart!=='undefined'&&smart.step===4);
const pause=()=>new Promise(r=>setTimeout(r,40));
async function ensureSession(){let {data:{session},error}=await client.auth.getSession();if(error||!session||session.user.id!==user?.id)throw Error('Session changed. Sign in again.');}
async function persist(){if(user)await idbPut(cacheKey(),{workspace:data,revision:rev,dirty});}
function valid(p){return p&&['mocks','mistakes','files','tests','attempts'].every(k=>Array.isArray(p[k]));}
async function remote(){await ensureSession();let {data:r,error}=await client.from('mistakelab_workspaces').select('revision,payload').eq('user_id',user.id).maybeSingle();if(error)throw error;return r;}
async function hydrate(row){if(!valid(row.payload))throw Error('Cloud record format is invalid.');const p=structuredClone(row.payload);p.files=await Promise.all(p.files.map(async f=>{if(typeof f.cloudPath!=='string'||!f.cloudPath.startsWith(user.id+'/'))throw Error('Invalid attachment path');let existing=data.files.find(x=>x.cloudPath===f.cloudPath&&x.blob instanceof Blob);if(existing)return {...f,blob:existing.blob};let {data:blob,error}=await client.storage.from(bucket).download(f.cloudPath);if(error)throw error;return {...f,blob};}));return p;}
async function encode(snapshot){let paths=new Map();for(const f of snapshot.files){if(!(f.blob instanceof Blob))throw Error('Attachment missing: '+f.name);if(!f.cloudPath||!f.cloudPath.startsWith(user.id+'/')){const path=user.id+'/'+crypto.randomUUID();const {error}=await client.storage.from(bucket).upload(path,f.blob,{upsert:false,contentType:'application/octet-stream'});if(error)throw error;f.cloudPath=path;paths.set(f.id,path);}}return {payload:{...snapshot,files:snapshot.files.map(({blob,...f})=>f)},paths};}
function schedule(){clearTimeout(timer);if(user&&ready&&!conflict)timer=setTimeout(()=>sync(false),800);}
save=async function(){if(!user)return origSave();if(!ready||switching)throw Error('Cloud account not ready');initExam();dirty=true;epoch++;await persist();render();say('Saved on device · waiting to sync');schedule();};
async function sync(manual=false){if(!user||!ready||busy||switching)return;if(conflict){say('Conflict: export backup, then choose Reload cloud copy.');return;}if(sessionBusy()&&!dirty&&!manual)return;busy=true;try{await ensureSession();if(dirty){const captured=epoch,base=rev,snapshot=structuredClone(data);say('Syncing…');const {payload,paths}=await encode(snapshot);await ensureSession();let result;if(base===0){result=await client.from('mistakelab_workspaces').insert({user_id:user.id,revision:1,payload,updated_at:new Date().toISOString()}).select('revision').single();}else{result=await client.from('mistakelab_workspaces').update({revision:base+1,payload,updated_at:new Date().toISOString()}).eq('user_id',user.id).eq('revision',base).select('revision').maybeSingle();}if(result.error?.code==='23505'||(!result.error&&!result.data)){conflict=true;throw Error('A newer cloud copy exists. Your local changes were preserved. Export backup before reloading.');}if(result.error)throw result.error;rev=Number(result.data.revision);for(const f of data.files){if(paths.has(f.id)&&!f.cloudPath)f.cloudPath=paths.get(f.id);}dirty=epoch!==captured;await persist();say(dirty?'New changes waiting to sync':'Synced · '+new Date().toLocaleTimeString());}else{const row=await remote();if(row&&Number(row.revision)!==rev){if(sessionBusy()){say('Cloud update available after current quiz');return;}const captured=epoch;let next=await hydrate(row);if(epoch!==captured||dirty||sessionBusy())return;data=next;rev=Number(row.revision);await persist();render();}say('Synced · '+new Date().toLocaleTimeString());}}catch(e){say('Sync paused: '+e.message);}finally{busy=false;if(dirty&&!conflict&&ready&&!switching) { /* retry on next poll or manual sync */ }}}
async function enter(session){if(switching)return;switching=true;ready=false;window.ml33View?.('login');gate(true);say('Loading your private workspace…');try{while(!db||!window.__mlLocalReady)await pause();user=session.user;window.__mlLiveKey='ml-live:'+user.id;const cached=await idbGet(cacheKey());data=cached?.workspace||empty();rev=Number(cached?.revision||0);dirty=!!cached?.dirty;epoch=0;conflict=false;let row;try{row=await remote()}catch(e){if(!cached)throw e;ready=true;document.getElementById('cloudAccount').textContent=user.email||'Signed in';document.getElementById('cloudSignout').hidden=false;document.getElementById('cloudLogin').hidden=true;document.getElementById('cloudSync').hidden=false;document.getElementById('cloudReload').hidden=false;gate(false);show('dashboard');say('Offline cached workspace · '+e.message);return;}if(row){if(dirty&&rev!==Number(row.revision)){conflict=true;}else if(!dirty){data=await hydrate(row);rev=Number(row.revision);}}else if(!dirty){dirty=true;}await persist();ready=true;document.getElementById('cloudAccount').textContent=user.email||'Signed in';document.getElementById('cloudSignout').hidden=false;document.getElementById('cloudLogin').hidden=true;document.getElementById('cloudSync').hidden=false;document.getElementById('cloudReload').hidden=false;gate(false);show('dashboard');say(conflict?'Conflict: local changes preserved':'Account connected');if(!conflict)schedule();}catch(e){say('Cannot open cloud workspace: '+e.message);document.getElementById('cloudExit').hidden=false;}finally{switching=false;}}
async function login(signup){if(switching||busy)return;const email=document.getElementById('cloudEmail').value.trim(),password=document.getElementById('cloudPassword').value;if(!email||password.length<6){say('Enter email and a password of at least six characters.');return;}try{say('Connecting…');let response=signup?await client.auth.signUp({email,password,options:window.MistakeLabAndroid?{}:{emailRedirectTo:location.href.split(/[?#]/)[0]}}):await client.auth.signInWithPassword({email,password});if(response.error)throw response.error;document.getElementById('cloudPassword').value='';if(response.data.session)await enter(response.data.session);else say('Check your email to confirm your account, then sign in.');}catch(e){say(e.message);}}
async function signout(){if(busy||switching||sessionBusy()){say('Finish the active quiz or sync first.');return;}if(dirty&&!confirm('Unsynced changes remain on this device. Sign out anyway?'))return;try{gate(true);const {error}=await client.auth.signOut();if(error)throw error;location.reload();}catch(e){gate(false);say(e.message);}}
async function reloadCloud(){if(!user||busy||switching||sessionBusy())return;if(!confirm('Replace local account records with the cloud copy? Export a backup first.'))return;busy=true;window.ml33View?.('login');gate(true);try{const row=await remote();if(!row)throw Error('No cloud copy exists');data=await hydrate(row);rev=Number(row.revision);dirty=false;conflict=false;await persist();render();say('Cloud copy loaded');}catch(e){say(e.message);}finally{busy=false;gate(false);}}
// V32: explicit workspace reset with optimistic revision protection.
window.ml32ResetWorkspace=async function(){
 if(!db||!window.__mlLocalReady||busy||switching||sessionBusy()||pending||v16Busy||mb.mode==='quiz'){alert('Finish the current quiz, import or sync before resetting.');return;}
 if(user&&(!ready||conflict)){alert('Resolve the cloud sync conflict before resetting. Export a backup first.');return;}
 const scope=user?'your signed-in cloud workspace and this device’s account cache':'this browser’s local guest workspace only';
 if(!confirm('Permanently reset '+scope+'? All tests, attempts, mistakes, revision records, notes, bookmarks, and uploaded file references will be cleared. Your login account is not deleted. Export a backup first.'))return;
 if(prompt('Type RESET to confirm permanent deletion:')!=='RESET')return;
 const previous=data;const cleared=empty();const liveKey=window.__mlLiveKey||'ml-live';
 if(!user){try{data=cleared;await origSave();localStorage.removeItem(liveKey);ml32ClearTransient();show('dashboard');alert('Local dashboard reset. Cloud accounts were not changed.');}catch(e){data=previous;render();alert('Local reset failed: '+e.message);}return;}
 busy=true;clearTimeout(timer);let committed=false;let cleanupError='';const main=document.querySelector('main'),head=document.querySelector('header');main.inert=true;head.inert=true;
 try{
  say('Resetting workspace…');const row=await remote();const base=Number(row?.revision||0);
  if(base!==rev){conflict=true;throw Error('Cloud workspace changed on another device. Export backup, reload cloud copy and try again.');}
  // Only clean up objects belonging to this account and referenced by its current workspace.
  const paths=[...new Set([...(row?.payload?.files||[]),...previous.files].map(f=>f.cloudPath).filter(p=>typeof p==='string'&&p.startsWith(user.id+'/')))];
  await ensureSession();const payload=cleared;let result;
  if(base===0){result=await client.from('mistakelab_workspaces').insert({user_id:user.id,revision:1,payload,updated_at:new Date().toISOString()}).select('revision').single();}
  else{result=await client.from('mistakelab_workspaces').update({revision:base+1,payload,updated_at:new Date().toISOString()}).eq('user_id',user.id).eq('revision',base).select('revision').maybeSingle();}
  if(result.error?.code==='23505'||(!result.error&&!result.data)){conflict=true;throw Error('Cloud workspace changed. No reset was committed. Reload cloud copy and try again.');}
  if(result.error)throw result.error;
  committed=true;data=cleared;rev=Number(result.data.revision);dirty=false;epoch++;conflict=false;localStorage.removeItem(liveKey);ml32ClearTransient();
  try{await persist();}catch(e){cleanupError='Local cache could not be updated. Reload the page while online. ';}
  // Delete referenced PDFs only after the database reset succeeds, never before.
  try{for(let i=0;i<paths.length;i+=100){await ensureSession();const {error}=await client.storage.from(bucket).remove(paths.slice(i,i+100));if(error)throw error;}}catch(e){cleanupError+='Some stored PDFs may remain in the private bucket: '+e.message;}
  show('dashboard');say(cleanupError?'Workspace reset · cleanup incomplete':'Synced · workspace reset');alert(cleanupError?'Workspace reset successfully, but: '+cleanupError:'Dashboard reset successfully in Supabase and on this device. Your account remains active.');
 }catch(e){if(!committed){data=previous;say('Reset cancelled: '+e.message);alert('Reset not completed: '+e.message);}else{say('Workspace reset · reload recommended');alert('Cloud reset committed. Reload the app: '+e.message);}}
 finally{busy=false;main.inert=false;head.inert=false;}
};
window.addEventListener('online',()=>sync(false));window.addEventListener('focus',()=>sync(false));setInterval(()=>sync(false),20000);
window.addEventListener('beforeunload',e=>{if(user&&dirty){e.preventDefault();e.returnValue='';}});
// Explicit, signed-in live diagnostics. Never modify the workspace row.
window.mlCheckSync=async function(){
 const out=document.getElementById('ml-sync-results');
 const run=document.getElementById('ml-sync-run');
 if(!out||!run)return;
 out.textContent='Checking your session…';run.disabled=true;
 const lines=[];
 try{
  if(!client||!user||!ready||switching||busy)throw Error('Sign in and wait for the workspace to finish loading.');
  await ensureSession();lines.push('Authentication: signed in.');
  const row=await remote();lines.push(row?'Workspace read: passed (revision '+row.revision+').':'Workspace read: connected, but no saved cloud row yet.');
  if(document.getElementById('ml-sync-storage').checked){
   const path=user.id+'/diagnostics/'+crypto.randomUUID()+'.txt';
   const marker='MistakeLab sync check '+crypto.randomUUID();
   const bucketApi=client.storage.from(bucket);
   let uploaded=false;
   try{
    await ensureSession();
    const up=await bucketApi.upload(path,new Blob([marker],{type:'text/plain'}),{upsert:false});
    if(up.error)throw up.error;
    uploaded=true;lines.push('Private storage upload: passed.');
    const down=await bucketApi.download(path);if(down.error)throw down.error;
    if(await down.data.text()!==marker)throw Error('Downloaded content did not match.');
    lines.push('Private storage download: passed.');
   }finally{
    if(uploaded){
     try{await ensureSession();const removed=await bucketApi.remove([path]);if(removed.error)throw removed.error;lines.push('Temporary file cleanup: passed.');}
     catch(e){lines.push('Temporary file cleanup failed: '+e.message+' · '+path);}
    }
   }
  }
  lines.push('Workspace write and second-device sync still require a real save and another signed-in device.');
 }catch(e){lines.push('Check failed: '+(e.message||String(e)));}
 finally{out.textContent=lines.join('\n');run.disabled=false;}
};
document.getElementById('cloudSync').onclick=()=>sync(true);document.getElementById('cloudReload').onclick=reloadCloud;document.getElementById('cloudSignout').onclick=signout;document.getElementById('cloudExit').onclick=signout;document.getElementById('cloudLogin').onclick=()=>{if(sessionBusy())return say('Finish the current quiz before signing in.');gate(true)};document.getElementById('cloudIn').onclick=()=>login(false);document.getElementById('cloudUp').onclick=()=>login(true);document.getElementById('cloudGuest').onclick=()=>{if(!user){gate(false);say('Local guest mode · not synced');}};
(async()=>{if(!cfg.url||!cfg.publishableKey){document.getElementById('cloudSync').hidden=true;document.getElementById('cloudReload').hidden=true;say('Local mode · configure Supabase inside this HTML');document.getElementById('cloudLogin').hidden=true;gate(false);return;}gate(true);try{if(!window.supabase)throw Error('Supabase library could not load');if(!/^https:\/\/[a-z0-9.-]+(?::\d+)?$/i.test(cfg.url)||/^sb_secret_/.test(cfg.publishableKey))throw Error('Use an HTTPS project URL and public publishable key only');client=window.supabase.createClient(cfg.url,cfg.publishableKey);const {data:{session},error}=await client.auth.getSession();if(error)throw error;if(session)await enter(session);else say('Sign in to sync your workspace, or continue locally.');client.auth.onAuthStateChange((event,session)=>{if(event==='SIGNED_OUT'&&user&&!switching){gate(true);location.reload();}});}catch(e){window.ml33View?.('login');say(e.message);}})();
})();


