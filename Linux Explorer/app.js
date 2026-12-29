const $=q=>document.querySelector(q)
const icons={
 menu:'M3 6h18M3 12h18M3 18h18',lang:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2Q3 12 12 22Q21 12 12 2',keys:'M2 5h20v14H2zM6 9h.1m4 0h.1m4 0h.1m4 0h.1M6 12h.1m4 0h.1m4 0h.1m4 0h.1M8 15h8',info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6M12 7v.3',
 diagram:'M2 3h7v6H2zM15 15h7v6h-7zM5 9v9h10M15 3h7v6h-7zM9 6h6',sequence:'M4 3v18M20 3v18M4 8h12l-3-3M20 16H8l3 3',expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',reset:'M4 10a8.5 8.5 0 1 1 2 8M4 4v6h6',prev:'M5 5v14M19 5 9 12l10 7Z',next:'M19 5v14M5 5l10 7-10 7Z',play:'M7 4v16l13-8Z',pause:'M6 5h4v14H6zM14 5h4v14h-4z',search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M15 15l6 6',trace:'M2 12h5l3-8 4 16 3-8h5',file:'M5 2h9l5 5v15H5zM14 2v6h5M9 12h6M9 16h6',edit:'M4 4h8M4 4v16h16v-8M10 11l9-9 3 3-9 9-4 1Z',copy:'M8 8h13v13H8zM4 16H3V3h13v1',link:'M10 14l4-4M8 10l-4 4a4.3 4.3 0 0 0 6 6l4-4M10 8l4-4a4.3 4.3 0 0 1 6 6l-4 4',disk:'M3 6a9 4 0 1 0 18 0 9 4 0 1 0-18 0M3 6v12c0 5 18 5 18 0V6M3 12c0 5 18 5 18 0',branch:'M6 8v8m0 0c0-6 12-1 12-8M3 5a3 3 0 1 0 6 0 3 3 0 1 0-6 0M15 5a3 3 0 1 0 6 0 3 3 0 1 0-6 0M3 19a3 3 0 1 0 6 0 3 3 0 1 0-6 0',pipe:'M3 5v14m18 0V5M3 9h18M3 15h18',chip:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',box:'M12 2l10 5v10l-10 5-10-5V7zM2 7l10 5 10-5M12 12v10',layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5'}
function icon(k){return '<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" fill="'+(['prev','next','play','pause'].includes(k)?'currentColor':'none')+'"><path d="'+icons[k]+'"/></svg>'}
const colors=['#61e1c0','#c4a2ff','#ffb477'],esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
for(const k of ['menu','keys','info','reset','prev','next','expand','diagram','sequence'])$('#'+k).insertAdjacentHTML('afterbegin',icon(k))
$('.search').insertAdjacentHTML('afterbegin',icon('search'))
$('.heading h2').insertAdjacentHTML('afterbegin',icon('trace'))
let step=0,seq=false,timer=null,tang=false
const slug=t=>t.name.toLowerCase().replace(/[^a-z]+/g,'-')
let topicNow=topics[0]
function list(){
 let group='',html='',q=$('#find').value.toLowerCase().trim()
 topics.forEach(t=>{
 if(!(t.name+' '+t.cmd+' '+t.steps.map(x=>x[1]).join(' ')+' '+t.group+' '+t.manual).toLowerCase().includes(q))return
 if(group!==t.group)html+='<small>'+(group=t.group)+'</small>'
 html+='<button class="'+(t===topicNow?'active':'')+'" data-topic="'+slug(t)+'">'+icon(t.icon)+esc(t.name)+'</button>'
 })
 $('nav').innerHTML=html||'<p>No matching topics.</p>'
}
function load(){
 stop();step=0
 topicNow=topics.find(t=>slug(t)===location.hash.slice(1).split("@")[0])||topics[0]
 step=Math.min(topicNow.steps.length-1,Math.max(0,parseInt(location.hash.split('@')[1],10)-1||0))
 $('#find').value='';list()
 $('nav .active')?.scrollIntoView({block:'nearest'})
 $('#category').textContent=topicNow.group
 $('h1').textContent=topicNow.name
 document.title=topicNow.name+' · Linux Explorer by ShadowByte'
 $('#cmd').innerHTML='<span>'+(['File system','Processes'].includes(topicNow.group)&&[0,1,3,5,7].includes(topics.indexOf(topicNow))?'$':'›')+'</span>'+esc(topicNow.cmd)
 $('#progress').max=topicNow.steps.length-1
 let cell=n=>'<td><span class=node style="background:'+colors[n]+'"></span>'+topicNow.nodes[n][0]+'</td>'
 $('tbody').innerHTML=topicNow.steps.map(([pair,op,out],i)=>'<tr tabindex="0" data-index="'+i+'"><td>'+String(i+1).padStart(2,'0')+'</td>'+cell(pair[0])+cell(pair[1])+'<td style="color:'+colors[pair[0]]+'">'+esc(op)+'</td><td>'+esc(out)+'</td></tr>').join('')
 render();window.scrollTo(0,0)
}
function shape(kind,c){
 let base='<path d="M-66 42L0 8 66 42 0 76Z" fill="'+c+'" opacity=".065" stroke="'+c+'"/><path d="M-56 41 0 13 56 41 0 69Z" fill="none" stroke="'+c+'" opacity=".32"/>'
 let chip='<g stroke="'+c+'" stroke-width="1.7" stroke-linejoin="round">'
 if(kind==='terminal')return base+chip+'<path d="M-17 39v-16h27v16l15 6-19 8-32-10Z" fill="#1e4040"/><path d="M-47-40l8-4L48-29V34l-8 5Z" fill="#275457"/><path d="M-47-40 40-25V39L-47 23Z" fill="#153035"/><path d="M-40-31 33-18v46l-73-12Z" fill="#0a1920"/><path d="M-26-15l11 11-11 7M-9 6l16 3" fill="none" stroke-width="4" stroke-linecap="round"/><circle cx="30" cy="32" r="1.3" fill="'+c+'"/></g>'
 if(kind==='disk')return base+chip+[-1,0,1].map(k=>'<g transform="translate(0 '+(-k*24)+')"><path d="M-41-9v18a41 14 0 0 0 82 0V-9" fill="#493020"/><ellipse cy="-9" rx="41" ry="14" fill="#71472d"/><path d="M-29 9l10 3" stroke-width="3"/><circle cx="28" cy="9" r="1.6" fill="'+c+'"/></g>').join('')+'</g>'
 if(kind==='file')return base+chip+'<path d="M-30-45h41l20 20v63h-61zM11-45v20h20M-16-8h32M-16 4h32M-16 16H5" fill="#263548"/></g>'
 let pins=Array.from({length:7},(_,k)=>'<path d="M'+(-42+k*6)+' '+(12+k*3.2)+'l-8 4v6" stroke-width="3"/>').join('')
 return base+chip+'<g fill="#372654">'+pins+'<g transform="scale(-1 1)">'+pins+'</g>'+[0,-12,-24].map(y=>'<g transform="translate(0 '+y+')"><path d="M-51 0 0 26 51 0V10L0 36-51 10Z" fill="#43305c"/><path d="M-51 0 0-26 51 0 0 26Z" fill="#5a407e"/><path d="M0 26v10"/></g>').join('')+'<path d="M-27-24 0-38 27-24 0-10Z" fill="#b590ff" stroke="#d5baff"/></g></g>'
}
function txt(x,y,str,size=17,c='#f3f1fc',cls=''){return '<text x="'+x+'" y="'+y+'" text-anchor="middle" class="'+cls+'" font-size="'+size+'" fill="'+c+'">'+esc(str)+'</text>'}
function scene(){
 const {nodes,steps}=topicNow,[pair,op]=steps[step],a=+pair[0],b=+pair[1],c=colors[a],X=[116,380,644],m=(X[a]+X[b])/2
 let h=seq?Math.max(315,100+steps.length*44):335
 let html='<svg viewBox="0 0 760 '+h+'" role="img" aria-label="'+nodes[a][0]+' to '+nodes[b][0]+'"><defs>'+colors.map((v,i)=>'<radialGradient id="g'+i+'"><stop stop-color="'+v+'" stop-opacity=".21"/><stop offset="1" stop-color="'+v+'" stop-opacity="0"/></radialGradient>').join('')+'</defs>'
 function connector(p,y,margin,on){
 let from=+p[0],to=+p[1],dir=Math.sign(to-from),x=X[from]+margin*dir,z=X[to]-margin*dir,v=on?colors[from]:'#605c72'
 return '<path d="M'+x+' '+y+'H'+z+'" stroke="'+v+'" stroke-width="2" stroke-dasharray="'+(on?'5 4':'4 6')+'"/><path d="M'+(z-10*dir)+' '+(y-5)+'l'+(10*dir)+' 5 '+(-10*dir)+' 5" fill="none" stroke="'+v+'" stroke-width="2"/>'+(on?'<g class=pulse style="color:'+v+'"><circle r="11" fill="currentColor" opacity=".2"/><circle r="5" fill="currentColor"/><animateMotion path="M'+x+' '+y+'H'+z+'" dur="'+(1.65/$('#speed').value)+'s" repeatCount="indefinite"/></g>':'')
 }
 if(seq){
 nodes.forEach(([n],i)=>html+=txt(X[i],33,n,18,colors[i])+'<path d="M'+X[i]+' 49V'+(h-20)+'" stroke="#5b566e" stroke-dasharray="4 5"/>')
 steps.forEach(([p,op],i)=>{let y=87+i*44;html+=connector(p,y,0,i===step)+txt((X[p[0]]+X[p[1]])/2,y-10,op.length>25?op.slice(0,23)+'…':op,14,i===step?colors[p[0]]:'#c4c0d5','mono')})
 }else{
 html+=connector(a+b===1?pair:'01',155,63,a+b===1)+connector(a+b===3?pair:'12',155,63,a+b===3)
 html+=txt(m,128,op.split('(')[0].slice(0,15),16,c,'mono')
 nodes.forEach(([name,sub,k],i)=>{html+='<g transform="translate('+X[i]+' 150)"><circle r="113" fill="url(#g'+i+')"/>'+shape(k,colors[i])+txt(0,109,name,21,colors[i],'label')+txt(0,134,sub,16,'#b7b4c8','mono')+'</g>'})
 }
 $('#scene').innerHTML=html+'</svg>'
 if(!timer||matchMedia('(prefers-reduced-motion: reduce)').matches){let svg=$('#scene svg');svg.pauseAnimations();svg.setCurrentTime(.83/$('#speed').value)}
}
function render(){
 let {steps,nodes,manual}=topicNow,[pair,op,out,title,en,ta]=steps[step],n=steps.length
 $('#prev').disabled=step===0;$('#next').disabled=step===n-1
 $('#progress').value=step;$('#count').textContent=(step+1)+' / '+n
 $('#lang').innerHTML=icon('lang')+(tang?'Tanglish':'English')
 for(let k of ['diagram','sequence']){$('#'+k).className=(k==='sequence')===seq?'active':'';$('#'+k).setAttribute('aria-pressed',(k==='sequence')===seq)}
 $('#play').innerHTML=icon(timer?'pause':'play');$('#play').setAttribute('aria-label',timer?'Pause':'Play')
 $('#details').innerHTML='<small>Step '+String(step+1).padStart(2,'0')+' of '+String(n).padStart(2,'0')+'</small><h2>'+title+'</h2><p>'+esc(tang?ta:en)+'</p><code>'+esc(op)+'</code><div class=facts>'+[['From',nodes[pair[0]][0]],['To',nodes[pair[1]][0]],['Result',out]].map(([k,v])=>'<div class=fact><span>'+k+'</span><b>'+esc(v)+'</b></div>').join('')+'</div><a href="'+(manual.startsWith('https')?manual:'https://man7.org/linux/man-pages/man2/'+manual+'.2.html')+'" target="_blank" rel="noopener noreferrer">Read documentation ↗</a>'
 document.querySelectorAll('tbody tr').forEach((r,i)=>{r.className=i===step?'now':'';r.setAttribute('aria-current',i===step?'step':'false')})
 scene()
}
function stop(){clearInterval(timer);timer=null}
function go(i){stop();step=Math.max(0,Math.min(i,topicNow.steps.length-1));render()}
function start(){
 if(step===topicNow.steps.length-1)step=0
 timer=setInterval(()=>{step++;if(step===topicNow.steps.length-1)stop();render()},4500/$('#speed').value);render()
}
$('#play').onclick=()=>timer?go(step):start()
$('#reset').onclick=()=>go(0)
$('#prev').onclick=()=>go(step-1)
$('#next').onclick=()=>go(step+1)
$('#speed').onchange=()=>{if(timer){stop();start()}else scene()}
$('#progress').oninput=e=>go(+e.target.value)
$('#sequence').onclick=()=>{seq=true;render()}
$('#diagram').onclick=()=>{seq=false;render()}
$('#lang').onclick=()=>{tang=!tang;render()}
$('#expand').onclick=()=>document.body.classList.toggle('focus')
$('#menu').onclick=()=>document.body.classList.toggle('open')
$('#find').oninput=list
$('nav').onclick=e=>{let t=e.target.closest('button');if(!t)return;document.body.classList.remove('open');if(location.hash==='#'+t.dataset.topic)load();else location.hash=t.dataset.topic}
$('tbody').onclick=e=>go(+e.target.closest('tr').dataset.index)
$('tbody').onkeydown=e=>{if(e.key==='Enter')go(+e.target.dataset.index)}
function modal(html){go(step);$('#content').innerHTML=html;$('dialog').showModal()}
$('#keys').onclick=()=>modal('<h2>Keyboard shortcuts</h2>'+[['Play or pause','Space'],['Step backward or forward','← / →'],['Switch view','V'],['Focus mode','F'],['Find a topic','/'],['Restart','R']].map(a=>'<div class=fact>'+a[0]+'<kbd>'+a[1]+'</kbd></div>').join(''))
$('#info').onclick=()=>modal('<h2>Linux Explorer</h2><p>Pick a topic and press Play. Select any trace row to inspect that step, or switch to Sequence to see the order of events.</p><p>These are simplified teaching examples. Commands are labels only. Nothing runs on your system. Real implementations can use different system calls, caching and scheduling.</p><p>Created by <a href="https://github.com/5H4D0WBY73" target="_blank" rel="noopener noreferrer" title="ShadowByte on GitHub">ShadowByte ↗</a>.</p>')
$('#close').onclick=()=>$('dialog').close()
document.addEventListener('keydown',e=>{
 if($('dialog').open||e.ctrlKey||e.altKey||e.metaKey)return
 if(e.key==='Escape'){document.body.classList.remove('open','focus');$('#find').blur();return}
 if(e.target.matches('input,select'))return
 if(e.key==='/'){e.preventDefault();document.body.classList.remove('focus');document.body.classList.add('open');$('#find').focus();return}
 const k={' ':'play',arrowleft:'prev',arrowright:'next',v:seq?'diagram':'sequence',f:'expand',r:'reset','?':'keys'}[e.key.toLowerCase()]
 if(k){e.preventDefault();$('#'+k).click()}
})
window.onhashchange=load;load()

let shareTimeout
$('#share').onclick=async()=>{
 const url=location.href.split('#')[0]+'#'+slug(topicNow)+'@'+(step+1)
 try{
  await navigator.clipboard.writeText(url)
  $('#share').textContent='Copied ✓'
  clearTimeout(shareTimeout)
  shareTimeout=setTimeout(()=>$('#share').textContent='Copy step link',1800)
 }catch{window.prompt('Copy this step link',url)}
}
