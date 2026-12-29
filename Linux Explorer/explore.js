const $=s=>document.querySelector(s),esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'),num=n=>String(n).padStart(2,'0')
let watching=null,followTimer
let f=flows[0],n=0,tab=0,seq=false,deep=false,timer,level=3
const colors=['#57dff7','#83aaff','#ffb455','#be92ff','#4dddab','#57dff7']
const lanes=['Process','Syscall','Kernel','Memory','Storage'],bios=['Firmware','GRUB','Kernel','RAM','Root FS','User']
const paths=['M2 4H22V20H2Z M6 9L9 12 6 15M12 15H17','M2 8H21L17 4M22 16H3L7 20','M5 5H19V19H5ZM9 9H15V15H9ZM9 2V5M15 2V5M9 19V22M15 19V22M2 9H5M2 15H5M19 9H22M19 15H22','M1 6H23V17H1ZM5 10V13M10 10V13M15 10V13M19 10V13M5 17V20M10 17V20M15 17V20M19 17V20','M2 17V8L6 4H18L22 8V20H2ZM2 13H22M6 16H8','M3 3H21V17H3ZM12 17V21M7 21H17']
function list(){
 let g='',query=$('input').value.toLowerCase()
 $('nav').innerHTML=[...flows].sort((a,b)=>['boot','cat','write','malloc','exec','pipe','curl'].indexOf(a.id)-['boot','cat','write','malloc','exec','pipe','curl'].indexOf(b.id)).filter(x=>[x.name,x.cmd,x.group,...x.steps.map(y=>y.label)].join(' ').toLowerCase().includes(query)).map(x=>{
 let h=x.group!==g?'<small>'+esc(x.group)+'</small>':'';g=x.group
 return h+'<button class="'+(x===f?'on':'')+'" data-id="'+x.id+'">'+esc(x.name)+'</button>'}).join('')||'<p>No matching flows</p>'
}
function canvas(){
 const boot=f.id==='boot',names=boot?bios:lanes.map((s,j)=>j===4&&f.id==='curl'?'Network':s),tags=boot?['UEFI','EFI','Linux','initramfs','NVMe','PID 1']:['Ring 3','ABI','Ring 0','RAM',f.id==='curl'?'NIC':'NVMe']
 const N=names.length,w=760,x=i=>w*(+i+.5)/N,steps=f.steps,start=Math.max(0,Math.min(n-2,steps.length-5)),s=steps[n],a=+s.path[0],b=+s.path[1]
 let html='<svg viewBox="0 0 760 424" role="img" aria-label="'+names[a]+' to '+names[b]+'"><defs><filter id="glow" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="6"/></filter></defs>'
 const txt=(xx,y,t,c,size=14,cl='')=>'<text x="'+xx+'" y="'+y+'" text-anchor="middle" class="'+cl+'" font-size="'+size+'" fill="'+c+'">'+esc(t)+'</text>'
 names.forEach((name,j)=>{
 let c=colors[j],active=j===a||j===b,X=x(j)
 html+='<g transform="translate('+X+' 0)"><path d="M0 94V403" stroke="'+c+'" opacity=".33" stroke-dasharray="4 6"/><rect x="-55" width="110" y="15" height="80" rx="11" fill="'+c+'" fill-opacity="'+(active?.13:.04)+'" stroke="'+c+'" stroke-opacity="'+(active?.7:.2)+'"/><path transform="translate(-12 24)" d="'+paths[j]+'" fill="none" stroke="'+c+'" stroke-width="1.8" stroke-linejoin="round"/>'+txt(0,66,name,c,15,'name')+txt(0,84,tags[j],'#a9b8cd',12)+'</g>'
 })
 function arrow(row,i,y,active){
 let [l,r]=row.path.split('').map(Number),z=x(l),e=x(r),dir=Math.sign(e-z),c=colors[l],m=(z+e)/2
 const label=row.label.slice(0,23),size=active?16:14,len=label.length*size*.61+24
 html+='<g data-i="'+i+'" style="cursor:pointer" opacity="'+(active?1:i<n?.75:.48)+'"><rect x="5" y="'+(y-41)+'" width="750" height="56" rx="9" fill="'+c+'" fill-opacity="'+(active?.08:0)+'"/>'+txt(23,y-8,num(i+1),active?c:'#9eabc1',13)
 html+='<path d="M'+z+' '+y+'H'+e+'m'+(-dir*10)+' -6l'+dir*10+' 6 '+(-dir*10)+' 6" stroke="'+c+'" stroke-width="'+(active?2.5:1.4)+'" fill="none"/><circle cx="'+z+'" cy="'+y+'" r="5" fill="'+c+'"/><rect x="'+(m-len/2)+'" y="'+(y-36)+'" width="'+len+'" height="26" fill="#101c2e" rx="7"/>'+txt(m,y-17,label,c,size)
 if(active)html+='<g><circle r="14" fill="'+c+'" filter="url(#glow)"/><circle r="6" fill="white" stroke="'+c+'" stroke-width="3"/><animateMotion path="M'+z+' '+y+'H'+e+'" dur="'+(1.6/$('#speed').value)+'s" repeatCount="indefinite"/></g>'
 html+='</g>'
 }
 if(seq)steps.slice(start,start+5).forEach((r,j)=>arrow(r,start+j,151+j*60,start+j===n))
 else{
 arrow(s,n,204,true)
 let state=stateAt(),vals=boot?[state.task,state.boot||'Preparing',s.label]:[state.task,state.cache||state.vma,state.output||state.file||s.label]
 vals.forEach((v,j)=>{let xx=135+245*j,c=colors[[0,3,2][j]]
 html+='<rect x="'+(xx-111)+'" y="301" width="222" height="80" rx="10" stroke="#2a394f" fill="#111c2c"/>'+txt(xx,329,(boot?['Running','Boot parameters','Event']:['Process','Memory','I/O'])[j],c,13)+txt(xx,357,v.length>23?v.slice(0,21)+'…':v,'#e6efff',14)})
 html+=txt(380,263,names[a]+'  →  '+names[b],'#d8e3f5',16)
 }
 $('#canvas').innerHTML=html+'</svg>'
 let svg=$('svg')
 if(!timer||matchMedia('(prefers-reduced-motion: reduce)').matches){svg.pauseAnimations?.();svg.setCurrentTime?.(.8/$('#speed').value)}
}
function stateAt(){
 let st={task:'Process',vma:'User mappings',fd0:'stdin',fd1:'stdout',fd2:'stderr',fd3:'free'}
 for(let i=0;i<=n;i++)Object.assign(st,f.steps[i].patch)
 return st
}
const kv=(k,v)=>'<div class="kv"><span>'+esc(k)+'</span><b>'+esc(v||'—')+'</b></div>',head=s=>'<small>'+s+'</small>'
function inspector(){
 const st=stateAt(),s=f.steps[n],boot=f.id==='boot',p=$('#panel')
 $('#tabs button').textContent=boot?'Boot log':'strace'
 document.querySelectorAll('#tabs button').forEach((b,j)=>b.classList.toggle('on',j===tab))
 if(!tab){
 let log=s.log||f.steps.slice(0,n).reverse().find(r=>r.log)?.log
 p.innerHTML=(f.raw?'':head(boot?'Illustrative boot events':'Selected calls · final results')+'<p>'+(boot?'Firmware and early boot events precede dmesg.':'Purple rows explain internal events outside strace. Call lines include eventual returns.')+'</p>')+f.steps.map((r,j)=>'<button data-i="'+j+'" class="'+(j===n?'on ':'' )+(r.log?'':'internal')+'"><span>'+num(j+1)+'</span>'+esc(r.log||'↳ '+r.label)+'</button>'+(j===n&&!boot?'<div class="detail">'+(!r.log&&log?'<code>'+esc('Last call · '+log)+'</code>':'')+(r.log?kv('Result',r.log.split(/\s*=\s*(?=[^=]*$)/).at(-1).slice(0,50))+kv('errno',r.log.match(/-1 (E[A-Z0-9]+)/)?.[1]||'—'):'')+'</div>':'')).join('')
 p.scrollTop=Math.max(0,$('#panel .on').offsetTop-p.clientHeight*.34)
 }else if(f.raw){p.innerHTML='<p>A syscall log does not contain a full memory or register snapshot. Use a modeled lesson to inspect these layers.</p>'}
 else if(tab===1){
 const idx=st.va&&st.va!=='–'?[39,30,21,12].map(b=>Number((BigInt(st.va)>>BigInt(b))&511n)):null
 p.innerHTML=head('File descriptor table')+(st.closed?'<p>No active descriptors in this view.</p>':[0,1,2,3,4].filter(j=>st['fd'+j]).map(j=>kv('fd '+j,st['fd'+j])).join(''))+head('Virtual memory')+kv('VMA',st.vma)+kv('VA',st.va)+head('4-level walk · 4 KiB')+'<div class="walk">'+['PGD','PUD','PMD','PTE'].map((v,i)=>'<button data-l="'+i+'" class="'+(level===i?'on':'')+'">'+v+'</button>').join('')+'</div>'+kv(['Bits 47–39','Bits 38–30','Bits 29–21','Bits 20–12'][level],idx?'Index '+idx[level]:'No selected VA')+kv('Entry',st.pte)+kv('Frame base',st.pa)+kv('Page cache',st.cache||'No file data tracked')
 }else{
 let reg=st.reg?.split(',')||[]
 p.innerHTML=head('Illustrative fields')+kv('task_struct',st.task)+kv('struct file',st.file)+kv('inode',st.inode)+(boot?kv('boot_params',st.boot):'')+head('Last ABI snapshot · x86-64')+['RAX','RDI','RSI','RDX'].map((v,j)=>kv(v,reg[j])).join('')+kv('CR3',st.cr3)+head('Buffer · hex')+'<pre>'+esc(st.buf||'No bytes yet')+'</pre>'+kv('Output',st.output)
 }
}
function render(){
 let s=f.steps[n]
 $('#story').innerHTML='<h2>'+esc(s.title)+'</h2><p>'+esc(deep?s.deep:s.plain)+'</p>'+(s.patch.output?'<pre>'+esc(s.patch.output)+'</pre>':'')
 $('#counter').textContent='Step '+num(n+1)+' / '+num(f.steps.length)
 $('output').textContent=(n+1)+'/'+f.steps.length
 $('input[type=range]').value=n
 $('#play').textContent=timer?'Ⅱ':'▶';$('#play').title=timer?'Pause':'Play'
 $('#prev').disabled=!n;$('#next').disabled=n===f.steps.length-1
 for(let [id,v] of Object.entries({simple:!deep,deep,seq,lanes:!seq}))$('#'+id).classList.toggle('on',v)
 canvas();inspector()
}
function cards(keys){return '<div class="deck">'+keys.map(k=>{let [a,b,c]=concepts[k];return '<div class="card"><strong>'+a+'</strong><p>'+b+'</p>'+(c?'<pre>'+esc(c)+'</pre>':'')+'</div>'}).join('')+'</div>'}
function stop(){clearInterval(timer);timer=null}
function go(i){if(watching)stopWatch();stop();n=Math.max(0,Math.min(f.steps.length-1,i));render()}
function play(){
 if(watching)stopWatch()
 if(timer)return go(n)
 if(n===f.steps.length-1)n=0
 if(f.steps.length===1)return go(0)
 timer=setInterval(()=>{n++;if(n>=f.steps.length-1)stop();render()},5000/$('#speed').value);render()
}
function load(){
 if(watching)stopWatch()
 let [id,i]=location.hash.slice(1).split('@')
 const old={ 'reading-a-file':'cat','writing-a-file':'write','fork-exec':'exec','pipes':'pipe','page-faults':'malloc' }
 if(id&&!flows.some(r=>r.id===id)&&!old[id]&&!id.startsWith('local')){location.replace('library.html'+location.hash);return}
 f=flows.find(r=>r.id===(old[id]||id))||flows[0]
 $('#group').textContent=f.group+' / '+f.name
 $('h1').textContent=f.cmd;document.title=f.name+' · Linux Explorer by ShadowByte'
 $('#status').textContent=f.raw?'Imported':'Simulated'
 $('#share').hidden=!!f.raw;$('#watch').hidden=true
 $('input[type=range]').max=f.steps.length-1
 $('#cards').innerHTML='<h2>Concept primer</h2>'+cards(f.terms.slice(0,4))
 $('input').value='';list();go(+i-1||0);window.scrollTo(0,0)
}
function modal(html){go(n);$('#inside').innerHTML=html;$('dialog').showModal()}
$('#close').onclick=()=>$('dialog').close()
$('#primer').onclick=()=>modal('<h2>'+esc(f.name)+' · Concept primer</h2><p>Before you start, meet the parts involved. Choose Deep internals for implementation details. The built-in examples model one possible Linux x86-64 path. Values, timing and kernel functions vary.</p>'+cards(f.terms))
$('#gloss').onclick=()=>modal('<h2>Concept cards</h2>'+cards(Object.keys(concepts)))
$('#menu').onclick=()=>document.body.classList.toggle('open')
$('input').oninput=list
$('nav').onclick=e=>{if(!e.target.dataset.id)return;document.body.classList.remove('open');location.hash=e.target.dataset.id;load();$('#primer').click()}
$('#panel').onclick=$('#canvas').onclick=e=>{let b=e.target.closest('[data-i],[data-l]');if(!b)return;if(b.dataset.l){level=+b.dataset.l;inspector()}else go(+b.dataset.i)}
document.querySelectorAll('#tabs button').forEach((b,j)=>b.onclick=()=>{tab=j;inspector()})
$('#play').onclick=play;$('#reset').onclick=()=>go(0);$('#next').onclick=()=>go(n+1);$('#prev').onclick=()=>go(n-1)
$('input[type=range]').oninput=e=>go(+e.target.value)
$('#speed').onchange=()=>{if(timer){stop();play()}else canvas()}
$('#simple').onclick=()=>{deep=false;render()};$('#deep').onclick=()=>{deep=true;render()}
$('#lanes').onclick=()=>{seq=false;canvas();render()};$('#seq').onclick=()=>{seq=true;render()}
$('#share').onclick=async()=>{let u=location.href.split('#')[0]+'#'+f.id+'@'+(n+1);try{await navigator.clipboard.writeText(u);$('#share').textContent='Copied ✓';setTimeout(()=>$('#share').textContent='Copy step link',1600)}catch{prompt('Copy step link',u)}}
document.onkeydown=e=>{if($('dialog').open||e.target.matches('input,select,button'))return;if(e.key==='ArrowRight')go(n+1);if(e.key==='ArrowLeft')go(n-1);if(e.key===' '){e.preventDefault();play()}}
$('#upload').onclick=()=>{modal('<h2>Replay a local trace</h2><p>Run this on Linux in a directory containing hello.txt. Select the resulting text file below. Keep sensitive logs private. Only the first 500 recognized syscall lines are displayed. No commands run in this page.</p><pre>strace -o trace.log cat hello.txt</pre><button class="on" onclick="document.querySelector(\'#file\').click()">Choose trace file</button><div id="follow"></div>')
 if(window.showOpenFilePicker){
 $('#follow').innerHTML='<h2>Follow a growing file</h2><p>Start this command in your Linux terminal. Choose trace.log while the command runs. New complete calls appear once per second. Stepping or switching flows stops following. Limited to 500 calls or 2 MB.</p><pre>strace -o trace.log sleep 20</pre><button class="on">Follow trace.log</button>'
 $('#follow button').onclick=async()=>{try{
 const [handle]=await window.showOpenFilePicker()
 const file=await handle.getFile()
 const steps=await parseFile(file)
 if(!steps.length)throw Error('Choose a trace with at least one completed call.')
 addFile(file,steps)
 history.replaceState(null,'','#'+f.id+'@'+steps.length)
 n=steps.length-1;render();watching=handle;$('#watch').hidden=false;$('#status').textContent='Following'
 followTimer=setInterval(async()=>{
 try{
 let next=await handle.getFile(),rows=await parseFile(next)
 if(handle!==watching)return
 if(rows.length>f.steps.length){f.steps=rows;n=rows.length-1;$('input[type=range]').max=n;render()}
 if(rows.length>=500||next.size>=2000000||rows.at(-1)?.label==='exit_group')stopWatch()
 }catch{if(handle===watching)stopWatch()}
 },1000)
 }catch(err){if(err.name!=='AbortError')$('#follow p').textContent=err.message}}
 }
}
function stopWatch(){clearInterval(followTimer);watching=null;$('#watch').hidden=true;$('#status').textContent='Imported'}
$('#watch').onclick=stopWatch
$('#file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return
 const steps=await parseFile(file);e.target.value=''
 if(!steps.length){$('#inside').textContent='No complete syscall lines found. Try the standard strace -o format.';return}
 addFile(file,steps)
}
async function parseFile(file){
 const lines=(await file.slice(0,2000000).text()).split('\n'),steps=[]
 for(let row of lines){
 let m=row.match(/(?:^|\s)([a-zA-Z_][\w]*)\((.*)\)\s+=\s+(.+)/);if(!m)continue
 const [,label,args,result]=m
 let description=({read:'Read bytes from a descriptor',write:'Write bytes to a descriptor',openat:'Open a path relative to a directory',close:'Release a descriptor',mmap:'Map addresses',execve:'Replace the program',brk:'Set or query the heap boundary'})[label]||'Request a kernel service'
 steps.push({label,title:label+'()',path:'12',log:row.slice(0,1600),plain:description+'. Reported result — '+result.slice(0,100),deep:'Arguments — '+args.slice(0,600)+' · Result — '+result.slice(0,150)+'. Internal kernel activity is not captured by strace.',patch:{task:'Imported trace',vma:'Unknown'}})
 if(steps.length===500)break
 }
 return steps
}
function addFile(file,steps){
 const id='local'+Date.now()
 flows.push({id,group:'Local traces',cmd:file.name,name:'Imported trace '+flows.filter(x=>x.raw).length,steps,terms:['syscall','fd','ring'],raw:true})
 $('dialog').close();document.body.classList.remove('open');tab=0;history.pushState(null,'','#'+id);load()
}
window.onhashchange=load;load()
