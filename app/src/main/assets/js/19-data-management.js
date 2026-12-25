
function ml32ClearTransient(){
 pending=null;active=null;idx=0;entered=0;
 smart={step:1,subjects:[],topics:[],mode:'All',count:20,quiz:[],index:0,answers:{},checked:{},start:0};
 mb={step:1,subjects:[],topics:[],count:20,mode:'select',quiz:[],answers:{},index:0,start:0};
 ml30State.search='';ml30State.subject='All';ml30State.kind='All';ml30State.open.clear();ml30State.settings.clear();
 for(const id of ['uploads','restore']){const e=$(id);if(e)e.value='';}
}
(()=>{
 const section=$('files');const box=document.createElement('div');box.className='panel ml32-danger-zone';box.innerHTML=`<h2>Data management</h2><p class="muted">Delete an unused test from Test Library without removing its past results. A full reset permanently clears your workspace, including test history, mistake book, revision progress, notes, bookmarks and uploaded file references.</p><p id="ml32DataCount" class="muted"></p><div class="actions"><button class="alt" onclick="backup()">Export backup first</button><button class="alt" onclick="show('exam')">Manage individual tests</button><button class="danger" onclick="ml32ResetWorkspace()">Reset entire dashboard</button></div><p class="muted">Signed-in reset updates Supabase and removes referenced PDFs from private storage after the database update. Guest reset affects only this browser. Your login account, theme and exam countdown are retained.</p>`;section.append(box);
 const base=render;render=function(){base();const el=$('ml32DataCount');if(el)el.textContent=`${(data.tests||[]).length} saved tests · ${(data.attempts||[]).length} completed attempts · ${(data.mistakes||[]).length} mistakes · ${(data.files||[]).length} uploaded files`;};
})();

