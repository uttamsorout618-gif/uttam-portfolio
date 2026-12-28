// Settle small deliberate turns without amplifying every trackpad event.
function settleScene(value,direction){
 return Math.round(value+.26*direction)
}
function onNearbyInput(section,type,handler,options){
 // Keep the browser's native scroll path free outside interactive scenes.
 new IntersectionObserver(([entry])=>{
   if(entry.isIntersecting)window.addEventListener(type,handler,options)
   else window.removeEventListener(type,handler,options)
 },{rootMargin:'900px 0px'}).observe(section)
}
(()=>{
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)],reduced=matchMedia('(prefers-reduced-motion:reduce)')
const projects=[
['ROZ Coffee','Café ordering system',['home','cafe','kitchen'],['Storefront','Customer menu','Kitchen display'],'A table QR code starts a dine-in order. Takeaway skips the scan. Both reach the same kitchen queue.','Next.js · Express · Prisma · PostgreSQL','A takeaway customer has no table number. Requiring a table scan at checkout blocked those orders.','Validate a table token only for dine-in. Kitchen staff accept and prepare tickets. Service staff record handoff, and the admin can review the order history.','#ff8549','#71371e'],
['GymOS','Membership software',['gym','scan'],['Overview','QR check-in'],'Gym staff can check attendance, see upcoming renewals and manage access across branches.','Node.js · Express · Prisma · PostgreSQL','A staff member may work at one branch while the owner manages several. Each needs a different view of member data.','Separate platform roles from gym roles and check membership before serving a branch request. The screens illustrate the dashboard and QR check-in flow.','#d1fa49','#323e14'],
['GrowthBridge','Website & CRM',['agency','process'],['Website','Services'],'A service enquiry becomes a lead with notes, a follow-up date and a history of the conversation.','JavaScript · Express · PostgreSQL · TOTP','Enquiries were easy to collect but hard to follow up on when they lived only in a spreadsheet.','Store enquiries in PostgreSQL, queue a copy for Sheets and keep follow-up notes behind a two-factor admin login. The public form stays separate from the CRM.','#60edcb','#103c36'],
['Master Prompt','Digital storefront',['store','pay'],['Collection','Checkout'],'A two-plan storefront connects a prompt library to Razorpay test checkout and manual delivery.','Node.js · Express · PostgreSQL · Razorpay test mode','Collecting payment and delivering a digital collection are separate events. A successful checkout alone cannot confirm delivery.','Create the order on the server, link it to the chosen plan and record delivery separately as pending, processing or delivered.','#ff8264','#642c23'],
['StudyCoach','Education dashboard',['study','studym'],['Dashboard','Mobile'],'A single workspace for coaching centres to manage batches, check fees and record attendance.','Dashboard · Attendance · Fee tracking','A teacher needs to take attendance quickly while office staff need to identify outstanding balances.','Group students by batch and surface outstanding fees alongside attendance. The mobile view keeps the most frequent tasks close at hand.','#c6a0ff','#39274c'],
['Smart Job','Matching interface · concept',['job','detail'],['Recommendations','Match details'],'A job search concept that shows which skills match a role and which ones still need work.','Interface design · Skill comparison','A match percentage gives a candidate little guidance on how to improve their profile.','Make the score inspectable. Show matched skills and gaps beside the role so the candidate can decide what to learn next.','#c3a4ff','#36245f']]
const pin=$('.pin'),work=$('#projects'),deck=$('#deck'),copy=$('#copy'),dlg=$('dialog')
let active=-1
const number=i=>String(i+1).padStart(2,'0')
const photo=(f,label)=>'<div class="'+(['agency','process','study'].includes(f)?'trim':'')+'"><img src="'+f+'.webp" alt="'+label+'"></div>'
function play(el,frames,duration=630){if(!reduced.matches)el.animate(frames,{duration,easing:'cubic-bezier(.2,.72,.22,1)'})}
const open=document.createElement('button')
open.className='inspect-project';open.textContent='Open project'
open.onclick=()=>openCase()
const compact=matchMedia('(max-aspect-ratio:6/5)')
function placeOpen(){
 if(compact.matches)copy.append(open)
 else deck.parentElement.after(open)
}
compact.addEventListener('change',placeOpen)
function show(i){
 if(i===active)return

 active=i
 let [name,type,files,labels,line,stack,why,how,color,glow]=projects[i]
 pin.style.setProperty('--tone',color)
 pin.style.setProperty('--wash',glow)


 copy.innerHTML='<small>'+type+'</small><h3>'+name+'</h3><p>'+line+'</p><div class="stack">'+stack+'</div>'
 placeOpen()

}
const detail=[
 'The kitchen marks an order ready. Service staff then record handoff and completion. Each status change is saved against the order.',
 'A platform account and a gym membership have separate roles. The same user can manage one gym and have reception access at another.',
 'The CRM stores enquiries in PostgreSQL and queues a Google Sheets backup. Administrator sign-in requires a password and a time-based code.',
 'The ₹199 and ₹299 plans use Razorpay in test mode. Delivery is tracked separately so a paid order can stay pending until the collection is sent.',
 'In the demo, open a batch to check attendance, then compare it with the fee records for that group.',
 'The design puts matching skills and missing skills beside the job description. It is a UI concept, with no live recommendation engine.'
]
// Standalone walkthroughs. No calls to a production backend or payment provider.
function sample(i,view){
 const [title,choices,compute]=[
  ['Order type',['Takeaway','Dine-in'],v=>v?'Table 5 · QR validated · Kitchen ticket #105':'No table scan required · Kitchen ticket #105'],
  ['Branch role',['Reception','Manager','No membership'],v=>['Attendance and check-in only','Attendance, renewals and revenue','Branch access denied'][v]],
  ['Backup status',['Sheets available','Sheets offline'],v=>v?'Lead saved in PostgreSQL · Backup queued for retry':'Lead saved in PostgreSQL · Backup synced'],
  ['Plan',['Basic','Complete'],v=>'₹'+[199,299][v]+' · Payment simulated · Delivery pending'],
  ['Batch',['Morning','Evening'],v=>{const fees=v?[0,300,450,0]:[200,0,0];return fees.filter(n=>n>0).length+' of '+fees.length+' students owe ₹'+fees.reduce((a,b)=>a+b,0)+' in total'}],
  ['Candidate skills',['HTML + CSS','HTML + CSS + JavaScript','HTML + CSS + JavaScript + React'],v=>{const gaps=['HTML','CSS','JavaScript','React'].slice(v+2);return (4-gaps.length)+'/4 skills matched · '+(gaps.length?'Missing '+gaps.join(', '):'All required skills covered')}]
 ][i]
 view.innerHTML='<div class="example"><small>Browser demo · Sample data</small><label>'+title+'<select>'+choices.map(c=>'<option>'+c+'</option>').join('')+'</select></label><output aria-live="polite"></output></div>'
 const input=view.querySelector('select')
 input.onchange=()=>view.querySelector('output').textContent=compute(input.selectedIndex)
 input.onchange()
}
function openCase(start=0){
 releaseScroll();clearTimeout(settleTimer);cancelAnimationFrame(frame)
 frame=vel=0;target=position=active;renderGallery(active,0)
 const [name,type,files,labels,line,stack,why,how]=projects[active]
 dlg.style.setProperty('--tone',projects[active][8]);$('#case').innerHTML='<small>'+type+'</small><h2 id="caseTitle">'+name+'</h2><p>'+stack+'</p><div class="switch">'+[...labels,'Try example'].map(s=>'<button>'+s+'</button>').join('')+(active===4?'<a href="https://studycoachapp.onrender.com/demo" target="_blank" rel="noopener">Open demo ↗</a>':'')+'</div><div class="view"></div><h3>The problem</h3><p>'+why+'</p><h3>The approach</h3><p>'+how+'</p><div class="engineering"><strong>'+(active===4?'Try it':active===5?'Design scope':'Implementation detail')+'</strong><p>'+detail[active]+'</p><a href="https://github.com/uttamsorout618-gif" target="_blank" rel="noopener">GitHub profile ↗</a></div><button class="act" id="more">Next project →</button>'
 let tabs=all('.switch button')
 tabs.forEach((b,j)=>b.onclick=()=>{tabs.forEach(t=>t.setAttribute('aria-pressed',t===b));if(j===files.length)sample(active,$('.view'));else $('.view').innerHTML=photo(files[j],labels[j]);play($('.view'),[{opacity:0},{opacity:1}],350)})
 tabs[Number.isInteger(start)?start:0].click()
 $('#more').onclick=()=>{const next=(active+1)%projects.length;go(next);position=next;vel=0;renderGallery(next,0);openCase();$("#close").focus({preventScroll:true})}
 if(!dlg.open)dlg.showModal();dlg.scrollTop=0;document.documentElement.style.overflow='hidden'
}
dlg.onclose=()=>{document.documentElement.style.overflow='';target=-1;measure()}
$('#close').onclick=()=>dlg.close()
dlg.onclick=e=>{if(e.target===dlg)dlg.close()}
const pinInset=72
const clip=(n,a=0,b=1)=>Math.max(a,Math.min(b,n))
const layers=projects.map(([name,type,files,labels,,,,,,glow],i)=>{
 const row=document.createElement('button')
 row.className='orbit-card'
 row.innerHTML=photo(files[0],name+' '+labels[0]);const image=row.querySelector('img');image.loading='eager';image.fetchPriority='low';image.decoding='async'
 row.onclick=()=>{if(!suppress)i===active?openCase():go(i)}
 deck.append(row)

 return {row}
})
let radius,drag=null,suppress=false,turn=0,start,span,position=0,target=0,frame=0,lastFrame=0,vel=0,requested=null
const lastProject=projects.length-1
function measure(){
 radius=layers[0].row.offsetWidth*.76
 deck.style.perspective=radius*3.45+'px'
 start=work.getBoundingClientRect().top+scrollY-pinInset
 span=(work.offsetHeight-pin.offsetHeight)/lastProject
 scrollWork();renderGallery(position,0)
}
function go(i){
 releaseScroll()
 clearTimeout(settleTimer)
 i=(i%6+6)%6
 if(Math.abs(i-position)>3)position+=Math.round((i-position)/6)*6
 requested=null
 window.scrollTo({top:start+span*i,behavior:'instant'})
 target=i;wake()
}
const dust=document.createElement('canvas')
dust.className='spiral'
dust.width=1080;dust.height=540
deck.before(dust)
const ctx=dust.getContext('2d')
work.addEventListener("sectionvisible",()=>renderGallery(position,vel))
const sparks=Array.from({length:innerWidth<760?115:260},()=>[Math.random()*540,Math.random()*6.28,15+Math.random()**3*175,Math.random()*2+.3])
function spiral(p){
 ctx.clearRect(0,0,1080,540)
 for(const [y,a,r,size] of sparks){
   const h=(y+540-(p*168)%540)%540
   const theta=a+p*1.05
   const x=540+42*Math.sin(h*.031+p*4)+Math.cos(theta)*r
   ctx.fillStyle=a<3?'#ff975c':'#ffdfbe'
   ctx.globalAlpha=(.55+.4*Math.sin(theta))*(1-r/270)
   ctx.fillRect(x,h,size,size*1.3)
 }
}
function renderGallery(p,speed){
 const q=((p%6)+6)%6,current=Math.round(q)%6,offset=q-Math.round(q)
 show(current)
 const calm=reduced.matches
 if(!calm && work.classList.contains("on-screen"))spiral(p)
 const bend=calm?0:clip(speed*.6,-4,4)
 layers.forEach(({row},i)=>{
   const d=i-p-6*Math.round((i-p)/6),depth=Math.abs(d),front=current===i
   const angle=d*67
   if(row.tabIndex!==(front?0:-1)||!row.hasAttribute('aria-label')){
   row.tabIndex=front?0:-1
   row.setAttribute('aria-label',(front?'Open case study for ':'Show ')+projects[i][0])
   }
   row.style.transform='translate3d('+0+'px,'+(radius*.141*d)+'px,'+(-radius)+'px) rotateY('+angle+'deg) translateZ('+radius+'px) rotateY('+(-19*d)+'deg) rotateZ('+(bend)+'deg) scale('+(1-.22*clip(depth)) +')'
   if(depth<.0001 && !bend)row.style.transform="none"
   row.style.opacity=clip((3-depth)*.91)*(.3+.7*clip(1-depth*.37))*(1-.24*clip(depth))

   row.style.pointerEvents=depth>1.45?'none':'auto'
 })
 const amount=calm?0:offset
 copy.style.transform='translate3d(0,'+(-amount*22)+'px,0)'
 copy.style.opacity=1-Math.pow(Math.abs(amount)*2,4)*.82
 copy.querySelector('h3').style.transform='translate3d('+(-amount*36)+'px,0,0)'
}
function follow(t){
 const dt=Math.min(.18,Math.max(.001,(t-lastFrame)/1000))
 lastFrame=t
 const prev=position
 position+=clip((target-position)*(1-Math.exp(-dt*13)),-2.65*dt,2.65*dt)
 if(Math.abs(target-position)<.01)position=target
 vel+=((position-prev)/dt-vel)*(1-Math.exp(-dt*14))
 if(Math.abs(vel)<.015)vel=0
 if(tracking){
   window.scrollTo({top:start+span*position,behavior:'instant'})
   if(position===target && idle){
     const extra=overflow
     releaseScroll()
     if(extra)dispatchEvent(new CustomEvent('scene-exit',{detail:{index:extra>0?2:1,delta:extra}}))
   }
 }
 renderGallery(position,vel)
 frame=(position!==target||vel)?requestAnimationFrame(follow):0
}
let settleTimer,tracking=false,idle=false,overflow=0,settleInput
function releaseScroll(){
 clearTimeout(settleInput)
 tracking=false;overflow=0
}
// Accumulate continuous wheel or touch input, then settle once per gesture.
function feedWork(e,delta,unit){
 if(!delta||!e.cancelable||e.defaultPrevented||e.ctrlKey||suppress||reduced.matches||document.querySelector('dialog[open]'))return false
 const end=start+span*lastProject,dir=Math.sign(delta)
 if(!tracking){
   const gap=dir>0?start-scrollY:scrollY-end
   if(scrollY<start-1||scrollY>end+1){
     if(gap<0||gap>Math.abs(delta))return false
     delta-=dir*gap
     target=position=dir>0?0:lastProject
     window.scrollTo({top:dir>0?start:end,behavior:'instant'})
   }else if(dir>0?scrollY>=end-1:scrollY<=start+1)return false
   tracking=true
   clearTimeout(settleTimer)
 }
 drag=null
 e.preventDefault()
 if((target-position)*dir<0){target=position;overflow=0}
 const next=target+delta/unit
 target=clip(next,0,lastProject)
 overflow=next===target?0:clip(overflow+(next-target)*unit,-innerHeight*.62,innerHeight*.62)
 idle=false
 clearTimeout(settleInput)
 settleInput=setTimeout(()=>{idle=true;target=clip(settleScene(target,dir),0,lastProject);wake()},100)
 wake()
 return true
}
onNearbyInput(work,'wheel',e=>{
 const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY
 feedWork(e,delta*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1),145)
},{passive:false})
let finger
window.addEventListener('touchstart',e=>{
 const t=e.touches[0]
 finger=e.touches.length===1?{x:t.clientX,y:t.clientY}:null
},{passive:true})
onNearbyInput(work,'touchmove',e=>{
 if(!finger||e.touches.length!==1||reduced.matches)return
 const t=e.touches[0],dy=finger.y-t.clientY
 if(Math.abs(t.clientX-finger.x)>Math.abs(dy)){finger=null;return}
 finger={x:t.clientX,y:t.clientY}
 feedWork(e,dy,Math.min(105,innerHeight*.14))
},{passive:false})
document.addEventListener('click',e=>{if(tracking&&e.target.closest('a,button'))releaseScroll()},true)
function wake(){
 if(reduced.matches){position=target;renderGallery(position,0);return}
 if(!frame){lastFrame=performance.now();frame=requestAnimationFrame(follow)}
}
function scrollWork(){
 if(dlg.open||drag||tracking)return
 const raw=clip((scrollY-start)/span,0,lastProject)
 // A direct section jump must not spin through unrelated projects.
 if(Math.abs(raw-position)>2 && (raw===0||raw===lastProject) && (scrollY<=start+1||scrollY>=start+lastProject*span-1)){
  cancelAnimationFrame(frame);clearTimeout(settleTimer);frame=vel=0
  position=target=raw;renderGallery(raw,0);return
 }
 if(requested!==null && Math.abs(raw-requested)<.005)requested=null
 clearTimeout(settleTimer)
 if(Math.abs(scrollY-start-raw*span)>innerHeight && frame){
   cancelAnimationFrame(frame);frame=vel=0;target=position=raw;renderGallery(raw,0);return
 }
 if((raw===0||raw===lastProject)&&raw===target&&active>=0)return
 const base=Math.floor(raw),f=raw-base
 const next=reduced.matches?Math.round(raw):base+f*f*f*(10-15*f+6*f*f)
 if(raw%1)settleTimer=setTimeout(()=>{
   if(!dlg.open&&!drag){target=Math.round(raw);wake()}
 },240)
 if(next===target&&active>=0)return
 target=next
 if(Math.abs(scrollY-start-raw*span)>innerHeight||active<0){
   cancelAnimationFrame(frame);frame=vel=0;position=target;renderGallery(position,0);return
 }
 wake()
}
function shift(d){go((requested??active)+d)}
window.addEventListener('scroll',scrollWork,{passive:true})
window.addEventListener('resize',measure)
const layoutObserver=new ResizeObserver(measure)
;[work,pin,$('#skills'),$('#home'),$('#marquee')].forEach(node=>layoutObserver.observe(node))
reduced.addEventListener('change',()=>{target=-1;measure()})
measure()
deck.ondragstart=()=>false
deck.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0||e.pointerType==="touch"&&tracking)return
 releaseScroll();clearTimeout(settleTimer);requested=null;suppress=false
 drag={x:e.clientX,y:e.clientY,p:position,t:e.timeStamp,v:0,last:e.clientX}
}
deck.onpointermove=e=>{
 if(!drag||!e.isPrimary)return
 if(!e.buttons){drag=null;suppress=false;scrollWork();return}
 const dx=drag.x-e.clientX
 if(!suppress){
   if(Math.abs(dx)<7||Math.abs(dx)<Math.abs(e.clientY-drag.y))return
   suppress=true;deck.setPointerCapture(e.pointerId)
 }
 const unit=radius*.95
 drag.v=.55*drag.v+.45*(drag.last-e.clientX)/Math.max(8,e.timeStamp-drag.t)/unit
 drag.last=e.clientX;drag.t=e.timeStamp
 target=drag.p+dx/unit;wake()
}
deck.onpointercancel=deck.onpointerup=e=>{
 if(!drag)return
 const v=e.timeStamp-drag.t<90?drag.v:0
 drag=null
 if(suppress){
   const dest=Math.round(target+clip(v*145,-1.4,1.4))
   position+=((dest%6+6)%6)-dest
   go(dest);setTimeout(()=>suppress=false,50)
 }else scrollWork()
}
document.addEventListener('keydown',e=>{if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||document.querySelector('dialog[open]')||Math.abs(pin.getBoundingClientRect().top-pinInset)>10)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();shift(e.key==='ArrowLeft'?-1:1)}})
})()
;(()=>{
const $=s=>document.querySelector(s),root=$('#skills'),list=$('#skills-list'),still=matchMedia('(prefers-reduced-motion: reduce)')
const data=[
['Frontend Development','HTML CSS JavaScript Next.js','ROZ Coffee · Try a sample order from checkout to pickup.','<div class="line"><strong>01 × Cappuccino</strong><select aria-label="Order type"><option>Takeaway</option><option>Dine-in · Table 5</option></select></div><div class="line"><output>Cart ready</output><button>Place order →</button></div>'],
['Backend Development','Node.js Express REST','GrowthBridge records enquiries in a private CRM. This separate demo calls the public GitHub API.','<div class="line"><a href="https://github.com/uttamsorout618-gif">GitHub profile ↗</a><button>Run request →</button></div><pre aria-live="polite">GET /users/uttamsorout618-gif</pre>'],
['Database Management','SQL PostgreSQL Prisma','ROZ Coffee · Filter sample orders to see how a join connects tickets to customers. This runs in the browser.','<select aria-label="Order status"><option>Ready</option><option>New</option></select><pre aria-live="polite"></pre>'],
['Data Analytics','Power_BI Excel SQL','ROZ Coffee · Compare sample order volumes from Monday to Sunday.','<div class="line"><select aria-label="Order type"><option>Dine-in</option><option>Takeaway</option></select><output></output></div><div class="bars"></div>'],
['AI & Machine Learning','Classification KNN','Study exercise · A three-nearest-neighbours model predicts a café rush from sample order counts.','<label>Orders in 10 minutes<input type="range" aria-label="Orders in ten minutes" min="1" max="30" value="17"></label><output></output><pre></pre>'],
['Tools & Technologies','Git GitHub Render','ROZ Coffee · See how I tracked down a checkout failure after deploying the backend.','<div class="line"><strong>Deployment log</strong><button>Next step →</button></div><pre aria-live="polite"></pre>']]
const icons={HTML:['#f6783e','5'],CSS:['#639cdc','3'],JavaScript:['#ffe054','JS'],'Next.js':['#fff','N'],'Node.js':['#83cc6c','JS'],Express:['#eee','ex'],REST:['#ff935a','{}'],SQL:['#7bcaff','DB'],PostgreSQL:['#9ecaea','PG'],Prisma:['#eee','△'],Power_BI:['#ffcf40','▟'],Excel:['#58c38a','X'],Git:['#f57552','⑂'],GitHub:['#fff','GH'],Render:['#c29aff','R'],Classification:['#ff9163','∴'],KNN:['#c4abff','K']}
function icon(n){
 const [color,t]=icons[n]
 const glyph=n==='GitHub'?'<path d="M12 2a10 10 0 0 0-3 19.5v-3c-3 .6-3.6-1.3-3.6-1.3-1-1.6-2-1.6-1.4-2 2-.3 2.1 2.5 5 1.5l.6-1.3C5 15 4 10.8 6.2 8.1L6.4 5.5 9.6 7h4.8l3.2-1.5.2 2.6C20 11 19 15 14.4 15.5l.6 2v4A10 10 0 0 0 12 2"/>':n==='Power_BI'?'<rect x="2" y="13" width="6" height="9"/><rect x="9" y="7" width="6" height="15"/><rect x="16" y="2" width="6" height="20"/>':(n==='HTML'||n==='CSS'?'<path d="M2 1h20l-2 19-8 3-8-3z"/>':n==='Node.js'?'<path d="M12 0 23 6v12l-11 6-11-6V6z"/>':'<rect x="1" y="1" width="22" height="22" rx="'+(n==='Next.js'?11:4)+'"/>')+'<text x="12" y="16.5" fill="#181311" font-size="12" font-weight="bold" text-anchor="middle">'+t+'</text>'
 return '<span><svg aria-hidden="true" viewBox="0 0 24 24" fill="'+color+'">'+glyph+'</svg>'+n.replace('_',' ')+'</span>'
}
let version=0
function setup(i,lab){
 const get=s=>lab.querySelector(s),btn=get('button'),box=get('pre'),sel=get('select'),out=get('output')
 if(i===0){
 let step=0
 btn.onclick=()=>{step=(step+1)%5;sel.disabled=step>0;out.textContent=['Cart ready','Ticket #104 · New','Kitchen · Preparing','Ready for '+(sel.selectedIndex?'table 5':'pickup'),sel.selectedIndex?'Served ✓':'Collected ✓'][step];btn.textContent=['Place order →','Accept order →','Mark ready →',sel.selectedIndex?'Serve order →':'Collect order →','Start again ↻'][step]}
 }
 if(i===1)btn.onclick=async()=>{let v=version;btn.disabled=true;box.textContent='Loading…';try{let r=await fetch('https://api.github.com/users/uttamsorout618-gif',{signal:AbortSignal.timeout(7000)});if(!r.ok)throw Error();let {login,public_repos,html_url}=await r.json();if(v===version)box.textContent='HTTP '+r.status+'\n'+JSON.stringify({login,public_repos,html_url},null,2)}catch{box.textContent='Request unavailable. Open GitHub below.'}finally{btn.disabled=false}}
 if(i===2){const users={1:'Ana',2:'Dev'},orders=[[104,1,'New'],[103,2,'Ready'],[102,1,'Ready']];sel.onchange=()=>box.textContent="SELECT o.id, c.name FROM orders o\nJOIN customers c ON o.customer_id = c.id\nWHERE o.status = '"+sel.value+"';\n\n"+orders.filter(o=>o[2]===sel.value).map(o=>'#'+o[0]+'    '+users[o[1]]).join('\n');sel.onchange()}
 if(i===3){get('.bars').innerHTML='<div></div>'.repeat(7);sel.onchange=()=>{let data=sel.selectedIndex?[14,15,9,18,16,22,27]:[24,21,26,19,28,39,41];lab.querySelectorAll('.bars div').forEach((bar,j)=>{bar.style.height=data[j]*2.4+'%';bar.textContent=data[j]});get('output').textContent=data.reduce((a,b)=>a+b)+' orders this week'};sel.onchange()}
 if(i===4){
 const slider=get('input'),samples=[[2,0],[5,0],[9,0],[12,0],[14,1],[18,1],[22,1],[28,1]]
 slider.oninput=()=>{let x=+slider.value,near=samples.slice().sort((a,b)=>Math.abs(a[0]-x)-Math.abs(b[0]-x)).slice(0,3);out.textContent=x+' orders · '+(near.filter(v=>v[1]).length>=2?'Busy':'Quiet');box.textContent='Nearest examples: '+near.map(v=>v[0]+(v[1]?' busy':' quiet')).join(' · ')}
 slider.oninput()
 }
 if(i===5){let j=0;const log=['01  Checkout settings returned HTTP 500.','02  Prisma reported P2021. The CafeSettings table was missing.','03  I ran the database migration on the deployed database.','04  I checked the settings endpoint again and confirmed it returned the order options.'];box.textContent=log[0];btn.onclick=()=>{j=(j+1)%4;box.textContent=log[j];btn.textContent=j===3?'Restart ↻':'Next step →'}}
}
const names=['Frontend','Backend','Database','Analytics','AI & ML','Dev Tools']
const colors=['#ff733c','#ffedcc','#a4e2c6','#ffcd64','#d3bbff','#b6d9f0']
const repeat=(n,fn)=>Array.from({length:n},(_,j)=>fn(j)).join('')
function sculpture(i){
 const id='alloy'+i,paint=n=>'url(#'+id+n+')'
 const gradient=(n,colors,x,y)=>`<linearGradient id="${id+n}" x2="${x}" y2="${y}">${colors.split(' ').map((c,k,a)=>`<stop offset="${k/(a.length-1)}" stop-color="#${c}"/>`).join('')}</linearGradient>`
 const defs=gradient('face','fffef8 d5d7d9 696a73 26262c 111217 41434c 15161a',.34,1)+gradient('side','24242a 94959f 14151c 34343e 08090c 64636b 111116',1,.14)+gradient('edge','ffffff 9f9da1 31303a ffffff 63656c',1,.75)
 const solid=(path,d=7)=>`<g fill="${paint('side')}" stroke-linejoin="round">${repeat(d,k=>`<path transform="translate(${(d-k)*.48} ${d-k})" d="${path}"/>`)}<path d="${path}" fill="${paint('face')}" stroke="${paint('edge')}" stroke-width="1.3"/></g>`
 const rack=(y)=>`<g transform="translate(0 ${y})"><path d="M26 20L52 3H135L113 20Z" fill="${paint('edge')}"/><path d="M111 20L135 3V19L111 38Z" fill="${paint('side')}"/><rect x="22" y="18" width="95" height="21" rx="5" fill="${paint('face')}" stroke="#ffffff9c"/>${repeat(7,k=>`<rect x="${32+k*5}" y="24" width="2.5" height="10" rx="1.2" fill="#090a0d"/>`)}<circle cx="103" cy="29" r="3" fill="#ff7639"/><circle cx="93" cy="29" r="2" fill="white"/></g>`
 let art
 if(!i)art=solid('M49 20L60 32L32 55L58 77L47 89L7 55Z')+solid('M84 7H101L72 101H55Z')+solid('M107 20L147 55L107 89L96 77L123 55L97 32Z')
 if(i===1)art=repeat(3,k=>rack(60-k*25))
 if(i===2)art=repeat(3,k=>`<g transform="translate(80 ${73-k*24})"><path d="M-45 0V16a45 15 0 0 0 90 0V0" fill="${paint('side')}"/><ellipse rx="45" ry="15" fill="${paint('face')}" stroke="${paint('edge')}"/><ellipse rx="32" ry="10" fill="none" stroke="#ffffff75"/><circle cx="24" cy="21" r="2" fill="#ff7845"/></g>`)
 if(i===3)art=repeat(4,k=>`<g transform="translate(${18+k*30} 0)">${solid('M0 93V'+[68,44,53,14][k]+'h22V93Z',6)}</g>`)
 if(i===4)art=repeat(9,k=>`<ellipse transform="rotate(${k*20} 80 55)" cx="80" cy="55" rx="24" ry="49" fill="none" stroke="${paint('face')}" stroke-width="6"/>`)+`<circle cx="80" cy="55" r="13" fill="${paint('face')}"/>`
 if(i===5)art=`<path d="M47 17V91M47 77C47 34 110 85 110 30" fill="none" stroke="${paint('side')}" stroke-width="12"/>`+[[47,19],[47,88],[110,27]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="17" stroke="${paint('face')}" fill="#14141a" stroke-width="8"/><circle cx="${x}" cy="${y}" r="6" fill="${colors[i]}"/>`).join('')
 return `<svg aria-hidden="true" viewBox="0 0 160 110"><defs>${defs}</defs><g class="object">${art}</g></svg>`
}
list.innerHTML='<div class="drum" role="group" aria-label="Skills carousel"></div><div class="wheel-nav"><button aria-label="Previous skill">←</button><div class="wheel-index"></div><button aria-label="Next skill">→</button></div><div class="chosen" aria-live="polite"></div><dialog id="skill-dialog" aria-labelledby="demo-heading"><button aria-label="Close demo">×</button><div class="sample"></div></dialog>'
const drum=$('.drum'),index=$('.wheel-index'),chosen=$('.chosen'),modal=$('#skill-dialog'),sample=modal.lastChild
let active=0,origin=null,offset=0,suppress=false
const cards=data.map(([title],i)=>{
 const b=document.createElement('button')
 b.className='leaf';b.style.setProperty('--paper',colors[i]);b.setAttribute('aria-label',title)
 b.innerHTML='<span>0'+(i+1)+' / 06 <i>↗</i></span>'+sculpture(i)+'<strong>'+names[i]+'</strong>'
 b.onclick=()=>{if(!suppress)i===active?openDemo():move(i)}
 drum.append(b)
 const dot=document.createElement('button');dot.setAttribute('aria-label','Show '+title);dot.onclick=()=>move(i);index.append(dot)
 return b
})
function openDemo(){
 const [title,tools,copy,html]=data[active]
 sample.innerHTML='<small>Interactive demo</small><h3 id="demo-heading">'+title+'</h3><div class="tags">'+tools.split(' ').map(icon).join('')+'</div><p>'+copy+'</p><div class="console">'+html+'</div>'
 setup(active,sample);modal.showModal();document.documentElement.style.overflow='hidden'
}
modal.firstChild.onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal)modal.close()}
modal.onclose=()=>document.documentElement.style.overflow=''
function draw(delta=0){
 cards.forEach((card,i)=>{
 let p=(i-active+9)%6-3+delta
 if(p < -3)p+=6
 if(p>3)p-=6
 const a=Math.abs(p),side=Math.sign(p)
 card.style.transform='translateX('+(side*(Math.min(a,1)*95+Math.max(a-1,0)*23))+'%) translateZ('+(-a*3.1)+'em) rotateY('+(-side*Math.min(a,2)*38)+'deg) scale('+(1-Math.min(a,2)*.105)+')'
 card.style.opacity=Math.max(0,Math.min(1-.18*a,(1.8-a)*1.025))
 card.style.zIndex=String(Math.round(100-30*a))
 card.style.pointerEvents=a>1.45?'none':'auto'
 })
}
function move(i,fromPage=false){
 active=(i+6)%6
 if(!fromPage)place(active)
 cards.forEach((b,j)=>{
 const on=j===active
 b.tabIndex=on?0:-1;b.setAttribute('aria-current',on);index.children[j].setAttribute('aria-current',on)
 b.setAttribute('aria-hidden',Math.abs(j-active)>1&&Math.abs(j-active)!==5)
 })
 draw()
 const [title,tools]=data[active]
 chosen.innerHTML='<div class="tags">'+tools.split(' ').map(icon).join('')+'</div><button class="act">Try demo ↗</button>'
 chosen.lastChild.onclick=openDemo
 if(!still.matches&&document.querySelector('#skills').classList.contains('on-screen'))chosen.animate([{opacity:.2,translate:'0 6px'},{opacity:1,translate:'0 0'}],350)
}
move(0,true)
$('.wheel-nav').firstChild.onclick=()=>move(active-1)
$('.wheel-nav').lastChild.onclick=()=>move(active+1)
list.addEventListener('keydown',e=>{
 if(modal.open||!['ArrowLeft','ArrowRight'].includes(e.key))return
 e.preventDefault();move(active+(e.key==='ArrowRight'?1:-1));cards[active].focus({preventScroll:true})
})
drum.onpointerdown=e=>{if(!e.isPrimary||e.button!==0)return;origin=e.clientX;offset=0;suppress=false}
drum.onpointermove=e=>{
 if(origin===null)return
 if(!e.buttons){origin=null;draw();return}
 offset=(e.clientX-origin)/(drum.clientWidth*.5)
 if(Math.abs(offset)>.035){suppress=true;drum.setPointerCapture(e.pointerId);drum.classList.add('dragging');draw(Math.max(-1,Math.min(1,offset)))}
}
function release(e){if(origin===null)return;origin=null;drum.classList.remove('dragging');if(suppress){move(active-(Math.abs(offset)>.26&&e.type!=='pointercancel'?Math.sign(offset):0));setTimeout(()=>suppress=false,60)}}
drum.onpointerup=release;drum.onpointercancel=release
// Keep the sticky section and interpolate between cards continuously.
// Accumulate distance, including new input while the deck is moving.
const stage=root.querySelector('.skill-stage'),last=cards.length-1,viewed=new Set()
let start,end,step,pos=0,goal=0,frame=0,time=0,inputAt=0,direction=0,exit=0
const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v))
const wrap=n=>(n+cards.length)%cards.length
function measureDeck(){
 start=Math.round(root.getBoundingClientRect().top+scrollY-72)
 end=start+root.offsetHeight-stage.offsetHeight
 step=(end-start)/last
 syncDeck()
}
function syncDeck(){
 if(frame)return
 const y=scrollY
 if(y<start-1||y>end+1){if(viewed.size)viewed.clear();if(active===(y<start?0:last))return}
 pos=goal=clamp(Math.round((y-start)/Math.max(1,step)),0,last)
 if(y>=start-1&&y<=end+1)viewed.add(pos)
 if(active!==pos)move(pos,true)
}
function stop(){
 cancelAnimationFrame(frame);frame=0;exit=0;direction=0
 drum.classList.remove('gliding')
}
function place(i){
 stop()
 pos=goal=i;viewed.add(i)
 window.scrollTo({top:start+step*i,behavior:'instant'})
}
measureDeck()
const sizeObserver=new ResizeObserver(measureDeck)
;[root,stage,$('#home'),$('#marquee')].forEach(node=>sizeObserver.observe(node))
window.addEventListener('scroll',syncDeck,{passive:true})
window.addEventListener('resize',measureDeck)
function renderDeck(){
 const nearest=Math.round(pos),i=wrap(nearest)
 if(i!==active)move(i,true)
 viewed.add(i)
 // The last-to-first wrap stays within the sticky interval.
 const slot=clamp(i+pos-nearest,0,last)
 window.scrollTo({top:start+step*slot,behavior:'instant'})
 if(!still.matches)draw(nearest-pos)
}
function glide(now){
 const dt=clamp((now-time)/1000,.001,.18)
 time=now
 const idle=now-inputAt>100
 if(idle)goal=settleScene(goal,direction)
 if(now-inputAt>800 && Math.abs(goal-pos)<.5)pos=goal
 const diff=goal-pos
 const speed=still.matches?9:2.65
 const amount=Math.min(Math.abs(diff),speed*dt,Math.abs(diff)*(1-Math.exp(-dt*13)))
 pos+=Math.sign(diff)*amount
 if(Math.abs(goal-pos)<.01)pos=goal
 renderDeck()
 const leaving=exit&&viewed.size===cards.length&&active===(exit>0?last:0)
 if((!idle&&!leaving)||pos!==goal){frame=requestAnimationFrame(glide);return}
 const spill=exit
 stop()
 pos=goal=active
 if(leaving){
   dispatchEvent(new CustomEvent('scene-exit',{detail:{index:spill>0?1:0,delta:spill}}))
 }
}
function feed(delta,unit){
 if(still.matches)return false
 const d=Math.sign(delta),now=performance.now()
 if(!d)return false
 let pixels=Math.abs(delta)
 if(!frame){
   const gap=d>0?start-scrollY:scrollY-end
   if(scrollY<start-1||scrollY>end+1){
     if(gap<0||gap>pixels+2)return false
     pixels=Math.max(0,pixels-gap)
     pos=goal=d>0?0:last
     viewed.clear();viewed.add(pos)
     window.scrollTo({top:d>0?start:end,behavior:'instant'})
   }
   if(viewed.size===cards.length&&active===(d>0?last:0))return false
   time=now
   drum.classList.add('gliding')
   frame=requestAnimationFrame(glide)
 }
 if(direction!==d){goal=pos;exit=0}
 direction=d;inputAt=now
 // Stop at the next outer edge, unless reversing before every skill has appeared.
 const base=Math.floor((pos+.5)/cards.length)*cards.length
 let bound=base+(d>0?last:0)
 if(viewed.size<cards.length&&Math.abs(pos-bound)<.005&&Math.abs(goal-bound)<.005&&pixels>0){
   bound+=d*cards.length
 }
 if(d*(goal-bound)>0)bound+=d*cards.length
 const proposed=goal+d*pixels/unit
 if(d*(proposed-bound)>0){
   exit=d*Math.min(innerHeight*.62,Math.abs(exit)+Math.abs(proposed-bound)*unit)
   goal=bound
 }else goal=proposed
 return true
}
function ignore(e){
 return !e.cancelable||e.defaultPrevented||e.ctrlKey||document.querySelector('dialog[open]')
}
onNearbyInput(root,'wheel',e=>{
 if(ignore(e)||still.matches)return
 const delta=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1)
 if(feed(delta,145))e.preventDefault()
},{passive:false})
let swipe=null
window.addEventListener('touchstart',e=>{
 const t=e.touches[0]
 swipe=e.touches.length===1?{x:t.clientX,y:t.clientY,last:t.clientY,locked:false}:null
},{passive:true})
onNearbyInput(root,'touchmove',e=>{
 if(!swipe||e.touches.length!==1||ignore(e))return
 const t=e.touches[0],dy=swipe.last-t.clientY
 if(!swipe.locked&&Math.abs(t.clientX-swipe.x)>Math.abs(t.clientY-swipe.y)){swipe=null;return}
 swipe.last=t.clientY
 if(feed(dy,Math.min(105,innerHeight*.14))){swipe.locked=true;e.preventDefault()}
 else if(swipe.locked){e.preventDefault();window.scrollBy({top:dy,behavior:'instant'})}
},{passive:false})
window.addEventListener('keydown',e=>{
 if(ignore(e)||e.altKey||e.metaKey||e.target.closest('input,textarea,select,button,a,[contenteditable]'))return
 const d={ArrowUp:-1,ArrowDown:1,PageUp:-1,PageDown:1,' ':e.shiftKey?-1:1}[e.key]
 const unit=e.key.startsWith('Arrow')?40:innerHeight
 if(d&&scrollY>=start-1&&scrollY<=end+1&&feed(d*unit,unit))e.preventDefault()
})
document.addEventListener('click',e=>{if(e.target.closest('a,button'))stop()},true)
const faces=$('#faces'),art=$('.duet')
const eyes=[['M804 572 Q835 577 871 594 C852 624 805 611 804 572',848,584],['M924 584 Q955 558 985 547 C990 582 950 611 924 584',943,567]]
faces.innerHTML=eyes.map(([p],i)=>'<clipPath id="iris'+i+'"><path d="'+p+'"/></clipPath><g clip-path="url(#iris'+i+')"><path d="'+p+'" fill="#ebd3c3"/><image href="fist-bump.webp" width="1254" height="1254" x="0" y="0" /></g>').join('')
const gaze=faces.querySelectorAll('image')
let visible=false
new IntersectionObserver(([e])=>visible=e.isIntersecting).observe(root)
function reset(){gaze.forEach(g=>g.style.transform='none')}
window.addEventListener('pointermove',e=>{
 if(!visible||still.matches||e.pointerType!=='mouse')return
 const r=art.getBoundingClientRect(),x=(e.clientX-r.left)*1254/r.width,y=(e.clientY-r.top)*1254/r.height
 gaze.forEach((g,j)=>{const [,cx,cy]=eyes[j],dx=x-cx,dy=y-cy,k=Math.max(500,Math.hypot(dx,dy));g.style.transform='translate('+8*dx/k+'px,'+3*dy/k+'px)'})
},{passive:true})
document.documentElement.addEventListener('pointerleave',reset)
still.onchange=reset
})()

;(()=>{
 const box=document.querySelector('#projects .word'),canvas=box.querySelector('canvas'),ctx=canvas.getContext('2d')
 const reduced=matchMedia('(prefers-reduced-motion:reduce)')
 let workVisible=false
 new IntersectionObserver(([entry])=>{
  workVisible=entry.isIntersecting
  if(!workVisible){cancelAnimationFrame(raf);raf=0;mx=my=-500;box.classList.remove('ready')}
 }).observe(box)
 let dots=[],mx=-500,my=-500,raf=0,w,h
 function draw(){
   raf=0;ctx.clearRect(0,0,w,h)
   let moving=false
   for(const d of dots){
     const dx=d.x-mx,dy=d.y-my,l=Math.sqrt(dx*dx+dy*dy),r=Math.min(w*.087,54)
     if(l<r){const f=(1-l/r)*4/(l||1);d.vx+=dx*f;d.vy+=dy*f}
     d.vx=(d.vx+(d.a-d.x)*.095)*.82;d.vy=(d.vy+(d.b-d.y)*.095)*.82
     d.x+=d.vx;d.y+=d.vy
     const speed=Math.abs(d.vx)+Math.abs(d.vy)
     moving ||= speed>.02
     ctx.fillStyle=speed>1.4?'#ffdb98':d.c
     ctx.beginPath();ctx.arc(d.x,d.y,d.s*(speed>1.4?1.4:1),0,Math.PI*2);ctx.fill()
   }
   box.classList.toggle('ready',moving || mx>=0)
   if(moving&&workVisible)raf=requestAnimationFrame(draw)
 }
 function build(){
   box.classList.remove('ready')
   cancelAnimationFrame(raf);raf=0;dots=[]
   if(reduced.matches){canvas.hidden=true;return}
   canvas.hidden=false
   w=canvas.clientWidth;h=canvas.clientHeight
   if(!w||!h)return
   canvas.width=w*2;canvas.height=h*2;ctx.scale(2,2)
   const size=parseFloat(getComputedStyle(box.querySelector('h2')).fontSize)
   ctx.font=size+'px Moda';ctx.fillStyle='#ffffff'
   ctx.fillText('Our',w/12,h*.5+size*.33)
   const left=ctx.measureText('Our').width+size*.085
   ctx.font='italic '+size+'px Moda';ctx.fillStyle='#ff6735'
   ctx.fillText('Work.',w/12+left,h*.5+size*.33)
   const data=ctx.getImageData(0,0,w*2,h*2).data,step=Math.max(3,Math.round(size/25))
   for(let y=1;y<h*2;y+=step)for(let x=1;x<w*2;x+=step){
      const i=4*(y*w*2+x)
      if(data[i+3]>45)dots.push({a:x/2,b:y/2,x:x/2,y:y/2,vx:0,vy:0,c:data[i+1]>180?'#fff5e4':'#ff6835',s:step*.246})
   }
   if(dots.length){draw()}
 }
 canvas.onpointermove=e=>{const b=canvas.getBoundingClientRect();mx=e.clientX-b.left;my=e.clientY-b.top;if(!raf)raf=requestAnimationFrame(draw)}
 canvas.onpointerleave=canvas.onpointercancel=canvas.onpointerup=()=>{mx=my=-500;if(!raf)raf=requestAnimationFrame(draw)}
 document.fonts.ready.then(()=>new ResizeObserver(build).observe(box))
 reduced.addEventListener('change',build)
})()
