(()=>{
 const section=document.querySelector('#process'),pin=section.querySelector('.build-pin')
 const track=pin.querySelector('.build-track'), art=pin.querySelector('.build-art')
 const copy=pin.querySelector('.studio-text'),brief=pin.querySelector('.brief')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const stages=[
  ['Discovery','What needs','to change?','I follow the people doing the work and find the step that slows them down.','Project brief'],
  ['Design','Sketch it.','Try it.','I turn the brief into a clickable flow and check it with the people who will use it.','Prototype'],
  ['Development','Connect','the pieces.','I connect the screens to the API and database, one working feature at a time.','Working build'],
  ['Testing','What could','go wrong?','I test what happens when a request fails or someone clicks the same button twice.','Tested build'],
  ['Deployment','Go live.','Keep watch.','I release the build, check the live app and watch for errors.','Live product']
 ]
 const atlas=new Image(),rooms=[],buttons=[],initial=copy.innerHTML
 let loaded=false,visible=false,selected=-1,animation=0,clock=0,drag=null
 const last=6,clamp=x=>Math.max(0,Math.min(x,last))
 const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
 const number=i=>'0'+i
 function makeButton(parent,label){
  const b=document.createElement('button')
  b.type='button';b.setAttribute('aria-label',label);parent.append(b);return b
 }
 const points=[[24,24],[76,24],[50,48],[24,73],[76,73]]
 stages.forEach(([label],j)=>{
  const step=makeButton(track,label),room=makeButton(art,'Explore '+label)
  step.textContent=number(j+1);step.title=label;buttons.push(step)
  room.className='room'
  const [x,y]=points[j]
  room.style.cssText='left:'+x+'%;top:'+y+'%;--dx:'+(50-x)/.34+'%;--dy:'+(44-y)*.925/.34+'%;--edge-x:'+(x-50)*1.4+'%;--edge-y:'+(y-48)*1.2+'%'
  room.innerHTML='<canvas width="512" height="512" aria-hidden="true"></canvas><span class="room-name">'+label+'</span>'
  rooms.push({room,c:room.firstChild.getContext('2d')})
  step.onclick=()=>jump(j+1)
  room.onclick=()=>jump(j+1===selected?0:j+1)
 })
 function still(c,j){
  c.clearRect(0,0,512,512)
  c.drawImage(atlas,j%3*512,Math.floor(j/3)*512,512,512,0,0,512,512)
 }
 const rocket=new Path2D('M292 23 Q332 70 323 137 Q353 172 342 225 L318 188 311 211 270 211 265 188 242 224 Q231 172 262 137 Q252 67 292 23')
 function draw(c,j,u){
  still(c,j)
  c.save()
  c.lineCap='round';c.lineJoin='round'
  const line=(x,y,a,b,color,w=3)=>{c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()}
  const dot=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
  const green='#8cf59e',warm='#ffbe47'
  const check=(x,y,r,s,col)=>{
   const a=ease(s*3),b=ease((s-.3)*1.5)
   line(x-r,y,x-r+a*.72*r,y+a*.7*r,col,.29*r)
   if(b)line(x-.28*r,y+.7*r,x+(-.28+b*1.28)*r,y+(.7-b*1.55)*r,col,.29*r)
  }
  if(j===0){
   const path=[[178,117],[269,122],[378,145],[384,220],[316,214],[247,201]]
   c.shadowColor='#ff9400';c.shadowBlur=12
   path.forEach(([x,y],i)=>{
    const f=ease(u*8-i)
    if(!f)return
    const [a,b]=path[Math.max(i-1,0)]
    line(a,b,a+(x-a)*f,b+(y-b)*f,warm);dot(x,y,6*f,'#fff8dd')
   })
   c.shadowBlur=0
   for(let i=0;i<7;i++)check(230+30*i,248+3*i,6,ease(9*u-4-i*.55),'#512b12')
  }else if(j===1){
   c.transform(.47,.065,-.18,.46,207,171)
   c.beginPath();c.moveTo(0,0);c.lineTo(320,0);c.lineTo(320,252);c.lineTo(0,252);c.lineTo(0,167);c.lineTo(54,93);c.lineTo(0,108);c.closePath();c.clip()
   c.fillStyle='#ffebd4';c.fillRect(0,0,325,255)
   ;[[12,14,295,30],[12,57,200,94],[225,57,82,94],[13,165,88,70],[115,165,88,70],[217,165,88,70]].forEach(([x,y,w,h],i)=>{
    const f=ease(4*u-.44*i)
    if(!f)return
    c.strokeStyle='#583625';c.lineWidth=3;c.setLineDash([2*(w+h)*f,2000]);c.strokeRect(x,y,w,h);c.setLineDash([])
    if(f===1)line(x+11,y+14,x+w*.65,y+14,i===0?'#392322':'#ff703d',9)
   })
   if(u>.58){
    const d=ease((u-.58)*3)
    line(242,116,290,116,'#ff6b23',23)
    dot(166+d*102,188-68*d,12,'#281921');dot(166+d*102,188-68*d,6,'white')
   }
  }else if(j===2){
   c.transform(1,-.12,0,1,154,178)
   c.fillStyle='#1b1c28';c.fillRect(0,0,106,78)
   for(let i=0;i<11;i++){
    const q=ease(u*15-i),x=8+i%3*5,y=5+i*6.8
    if(q)line(x,y,x+(70-i*11%43)*q,y,[warm,'#86dcff',green,'#ff97aa'][i%4],2.4)
   }
   if(u>.78){c.fillStyle=green;c.fillRect(57,57,46,18);c.fillStyle='#142828';c.font='bold 11px monospace';c.fillText('200 OK',60,70)}
  }else if(j===3){
   const f=ease((u-.4)*5)
   if(f<1){const y=205+40*Math.sin(18*u-1.5),r=Math.sqrt(44*44-(y-205)**2);line(297-r,y,297+r,y,'#f54b19',3)}
   dot(297,205,42*f,'#ffeacb')
   check(297,205,23,ease(5*u-2.85),'#218244')
   for(let i=0;i<4;i++)dot(412,181+32*i,7,u>.57+.07*i?green:'#ff5933')
  }else{
   const dy=368*ease((u-.25)/.72)
   c.save();c.beginPath();c.moveTo(233,0);c.lineTo(356,0);c.lineTo(356,253);c.lineTo(233,253);c.closePath();c.clip()
   c.clearRect(233,0,123,254)
   c.transform(1,.18,0,1,0,-30)
   c.fillStyle='#595050';c.fillRect(225,18,148,20)
   const wall=c.createLinearGradient(0,38,0,260)
   wall.addColorStop(0,'#2b1914');wall.addColorStop(.6,'#402012');wall.addColorStop(1,'#ffc369')
   c.fillStyle=wall;c.fillRect(225,38,148,232)
   c.restore()
   const glow=c.createRadialGradient(294,270,8,294,270,100)
   glow.addColorStop(0,'#fff7c4');glow.addColorStop(.56,'#ffb447ed');glow.addColorStop(1,'#ff8c1700')
   c.fillStyle=glow;c.fillRect(194,170,200,200)
   c.translate(0,-dy)
   c.shadowColor='#ffa428';c.shadowBlur=16
   for(let i=0;i<3;i++){
    c.fillStyle=['#ff7500','#ffcf26','#fffee0'][i]
    c.beginPath();c.moveTo(270+i*6,205);c.lineTo(314-i*6,205);c.lineTo(292,304-i*17+9*Math.sin(69*u));c.fill()
   }
   c.shadowBlur=0;c.save();c.clip(rocket);c.drawImage(atlas,512,512,512,512,0,0,512,512);c.restore()
   c.translate(0,dy)
   if(u>.78){c.strokeStyle=green;c.lineWidth=3;c.beginPath();c.arc(294,158,56,-Math.PI/2,Math.PI*(2*ease(6*(u-.78))-.5));c.stroke();check(294,158,32,ease((u-.82)*6),green)}
  }
  c.restore()
 }
 function animateRoom(){
  cancelAnimationFrame(animation)
  if(!visible||!loaded||selected<1||selected>5)return
  const j=selected-1
  clock=performance.now()
  function paint(now){
   const u=reduced.matches?1:Math.min(1,Math.max(0,(now-clock-210)/2580))
   draw(rooms[j].c,j,u)
   if(u<1)animation=requestAnimationFrame(paint)
  }
  paint(clock)
 }
 function show(i){
  if(i===selected)return
  selected=i
  const active=i>0&&i<6
  art.classList.toggle('focused',active)
  buttons.forEach((step,j)=>{
   const {room,c}=rooms[j]
   step.classList.toggle('done',i>j+1)
   for(const b of [step,room])b.setAttribute('aria-pressed',String(i===j+1))
   if(loaded)still(c,i===6&&j===4?5:j)
  })
  brief.hidden=!active
  if(active){
   const [name,first,second,desc,output]=stages[i-1]
   copy.innerHTML='<small>Studio / '+number(i)+' of 05<span>'+name+'</span></small><h2 id="build-title">'+first+' <em>'+second+'</em></h2><p>'+desc+'</p>'
   brief.textContent=output;brief.setAttribute('aria-label',output+'. Continue to '+(i===5?'studio overview':stages[i][0]))
  }else copy.innerHTML=i===0?initial:'<small>The process &nbsp; / &nbsp; Uttam Sorout</small><h2 id="build-title">Built and <em>live.</em></h2><p><strong>Five stages. One working product.</strong>The next step starts with feedback.</p>'
  if(visible&&!reduced.matches){
   copy.getAnimations().forEach(a=>a.cancel())
   copy.animate([{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{duration:410,easing:'ease-out'})
   if(active&&!drag)brief.animate([{opacity:.1,translate:'0 10px'},{opacity:1,translate:'0 0'}],{duration:360})
  }
  animateRoom()
 }
 atlas.onload=()=>{
  loaded=true;rooms.forEach(({c},j)=>still(c,selected===6&&j===4?5:j));animateRoom()
 }
 new IntersectionObserver(([entry])=>{
  if(entry.isIntersecting&&!atlas.src)atlas.src='studio.webp'
 },{rootMargin:'1200px 0px'}).observe(section)
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;animateRoom()}).observe(section)
 let moved=false
 brief.onclick=()=>{if(!moved)jump(selected+1);moved=false}
 brief.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  moved=false;drag={x:e.clientX,y:e.clientY};brief.setPointerCapture(e.pointerId)
 }
 brief.onpointermove=e=>{
  if(!drag)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(Math.hypot(dx,dy)>6)moved=true
  if(moved)brief.style.translate=dx+'px '+dy+'px'
 }
 brief.onpointerup=e=>{
  if(!drag)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  drag=null;brief.style.translate=''
  if(moved&&Math.hypot(dx,dy)>26)jump(dx< -40&&Math.abs(dx)>Math.abs(dy)?selected-1:selected+1)
 }
 brief.onpointercancel=()=>{drag=null;brief.style.translate='';moved=false}
 brief.onkeydown=()=>moved=false
 let position=0,goal=0,previousTime=0,idleTimer,exit=0,frame=0
 let bounds
 function measureBounds(){
  const rect=section.getBoundingClientRect()
  const span=Math.max(1,rect.height-pin.offsetHeight)
  bounds={start:scrollY+rect.top,span,unit:span/last}
 }
 function metrics(){return bounds}
 measureBounds()
 const layout=new ResizeObserver(()=>{measureBounds();sync()})
 for(const node of [section,pin,document.body])layout.observe(node)
 function stop(){
  cancelAnimationFrame(frame)
  clearTimeout(idleTimer)
  frame=exit=0
 }
 function sync(){
  if(reduced.matches||frame)return
  const {start,unit}=metrics()
  position=goal=clamp((scrollY-start)/unit)
  show(Math.round(position))
 }
 function jump(i){
  stop()
  position=goal=i
  direction=0
  show(i)
  if(!reduced.matches){
   const {start,unit}=metrics()
   window.scrollTo({top:start+unit*i,behavior:'instant'})
  }
 }
 track.addEventListener('keydown',e=>{
  const index=Array.from(track.children).indexOf(e.target)
  const next={ArrowRight:(index+1)%5,ArrowLeft:(index+4)%5,Home:0,End:4}[e.key]
  if(next===undefined)return
  e.preventDefault()
  track.children[next].focus({preventScroll:true})
  jump(next+1)
 })
 function glide(now){
  const dt=Math.max(1,Math.min(290,now-previousTime))
  previousTime=now
  const delta=goal-position
  position+=Math.sign(delta)*Math.min(dt/655,Math.abs(delta)*(1-Math.exp(-dt/82)))
  if(Math.abs(goal-position)<.005)position=goal
  const {start,unit}=metrics()
  window.scrollTo({top:start+position*unit,behavior:'instant'})
  show(Math.round(position))
  if(position!==goal){frame=requestAnimationFrame(glide);return}
  frame=0
  if(exit){
   const direction=exit
   exit=0
   dispatchEvent(new CustomEvent('scene-exit',{detail:{index:direction>0?4:3,delta:direction}}))
  }
 }
 let direction=0
 function feed(delta,unit){
  if(!delta||reduced.matches||document.querySelector('dialog[open]'))return false
  const d=Math.sign(delta),{start,span,unit:step}=metrics()
  const y=scrollY-start
  if(!frame){
   if(y< -1||y>span+1){
    const gap=d>0?-y:y-span
    if(gap<0||gap>Math.abs(delta))return false
    delta-=d*gap
    position=goal=d>0?0:last
   }else if((y<=1&&d<0)||(y>=span-1&&d>0))return false
   else if(y>last*step+1&&d>0)return false

   if(y>last*step+1&&d<0)return false
   previousTime=performance.now()
   frame=requestAnimationFrame(glide)
  }
  clearTimeout(idleTimer)
  if(direction!==d){goal=position;exit=0}
  direction=d
  const next=goal+delta/unit
  goal=clamp(next)
  if(next>last+.01||next<-.01)exit=d
  idleTimer=setTimeout(()=>{
   if(exit)return
   goal=clamp(settleScene(goal,direction))
   if(!frame&&position!==goal){
    previousTime=performance.now()
    frame=requestAnimationFrame(glide)
   }
  },125)
  return true
 }
 onNearbyInput(section,'wheel',e=>{
  if(!e.cancelable||e.defaultPrevented||e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY))return
  if(feed(e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1),155))e.preventDefault()
 },{passive:false})
 let touch
 addEventListener('touchstart',e=>{
  touch=e.touches.length===1?e.touches[0]:null
 },{passive:true})
 onNearbyInput(section,'touchmove',e=>{
  if(!touch||e.touches.length!==1||!e.cancelable||e.defaultPrevented)return
  const t=e.touches[0],dy=touch.clientY-t.clientY,dx=touch.clientX-t.clientX
  touch=t
  if(Math.abs(dy)>Math.abs(dx)&&feed(dy,Math.min(145,innerHeight*.18)))e.preventDefault()
 },{passive:false})
 addEventListener('pointerdown',stop,{passive:true})
 addEventListener('keydown',stop)
 addEventListener('scroll',sync,{passive:true})
 addEventListener('resize',()=>{stop();measureBounds();sync()})
 reduced.addEventListener('change',()=>{stop();measureBounds();sync();animateRoom()})
 show(0)
 sync()
})()
