// Camera B. Measure only the untransformed sections. The pinned interactions
// keep their original scroll ranges, pointer handlers and keyboard navigation.
;(()=>{
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const clamp=x=>Math.max(0,Math.min(1,x))

 const shots=[
  ['skills','.skill-stage',['.duet','.skill-tools']],
  ['projects','.pin',['.mast','.scene','.partners','#copy','.inspect-project']],
  ['about',null,['.photo','.notepad']],
  ['process','.build-pin',['.build-copy','.build-art']],
  ['contact',null,['.talk-copy','.talk-art','footer']]
 ].map(([id,stage,items])=>{
  const root=document.getElementById(id)
  const panel=stage&&root.querySelector(stage)
  return {root,panel,items:items.map(s=>root.querySelector(s)).filter(Boolean)}
 })
 const light=document.createElement('div')
 light.className='camera-vignette'
 light.setAttribute('aria-hidden','true')
 document.body.append(light)
 let w,h,frame=0,dirty=true,previous=[]
 // Only bridge the space between scenes. A tall notebook or hero stays readable.
 let wheelAt=-Infinity,tail=false,prior=0
 let route=0,heading=0,reverse=0
 let gaps=[],flight=0,settle=0,lastY=scrollY,dir=0,touch=null,consumed=false,pressed=false
 function bounds(){
  const home=document.querySelector('#home').getBoundingClientRect()
  const max=document.documentElement.scrollHeight-h
  gaps=shots.map((s,i)=>{
   const prev=shots[i-1]
   const from=!prev?Math.max(0,home.bottom+scrollY-h):
    prev.panel?prev.bottom-prev.panel.offsetHeight-(i===4?0:72):
    Math.max(prev.top-72,prev.bottom-h)
   return [Math.round(from),Math.round(Math.min(max,s.top-(i<3?72:0)))]
  })
 }
 function cancel(){
  cancelAnimationFrame(flight);flight=0
  clearTimeout(settle);lastY=scrollY;tail=false
 }
 function run(i,d){
  if(flight||reduce.matches||document.querySelector('dialog[open]'))return
  clearTimeout(settle)
  const begin=scrollY,time=performance.now()
  route=i;heading=d;reverse=0;tail=true
  const [a,b]=gaps[i]
  const distance=Math.abs((d>0?b:a)-begin)
  const duration=Math.max(135,360*Math.min(1,distance/Math.max(1,b-a)))
  function step(){
   if(dirty)paint()
   const target=gaps[i][d>0?1:0]
   const t=clamp((performance.now()-time)/duration)
   const y=begin+(target-begin)*(t*t*(3-2*t))
   window.scrollTo({top:y,behavior:'instant'})
   lastY=scrollY
   paint()
   flight=t<1?requestAnimationFrame(step):0
  }
  flight=requestAnimationFrame(step)
 }
 function bridge(e,delta){
  if(!delta||!e.cancelable||e.defaultPrevented||e.ctrlKey||reduce.matches||document.querySelector('dialog[open],nav.open'))return
  if(flight){
   e.preventDefault()
   // Ignore tiny trackpad rebounds but let a deliberate reversal take over.
   reverse=Math.sign(delta)===heading?0:reverse+Math.abs(delta)
   if(reverse>=12){
    cancel()
    run(route,-heading)
   }
   return
  }
  if(dirty)paint()
  const d=Math.sign(delta),y=scrollY
  const i=gaps.findIndex(([a,b])=>d>0?y>=a-1&&y<b-1:y>a+1&&y<=b+1)
  if(i<0)return
  e.preventDefault()
  run(i,d)
 }
 addEventListener('wheel',e=>{
  if(e.ctrlKey||!e.cancelable||Math.abs(e.deltaY)<Math.abs(e.deltaX)||!e.deltaY)return
  const now=performance.now(),amount=Math.abs(e.deltaY)
  const trailing=tail&&!flight&&now-wheelAt<135&&Math.sign(e.deltaY)===heading&&amount<=prior*1.35+2
  wheelAt=now;prior=amount
  if(trailing){e.preventDefault();return}
  if(!flight)tail=false
  bridge(e,e.deltaY)
 },{capture:true,passive:false})
 addEventListener('touchstart',e=>{
  consumed=false
  touch=e.touches.length===1?e.touches[0]:null
  if(!touch)cancel()
 },{passive:true})
 addEventListener('touchmove',e=>{
  if(!touch||e.touches.length!==1)return
  if(consumed&&!flight){if(e.cancelable)e.preventDefault();return}
  const p=e.touches[0],dy=touch.clientY-p.clientY
  if(Math.abs(dy)<Math.abs(touch.clientX-p.clientX)){touch=null;return}
  bridge(e,dy)
  consumed=!!flight;touch=p
 },{capture:true,passive:false})
 // Native momentum, keyboard scrolling and scrollbar drags may also end in a gap.
 function finish(){
  if(flight||pressed||touch||!dir||reduce.matches)return
  const i=gaps.findIndex(([a,b])=>scrollY>a+1&&scrollY<b-1)
  if(i>=0)run(i,dir)
 }
 function changed(){
  if(reduce.matches)return
  if(!flight)queue()
  if(flight||scrollY===lastY)return
  dir=Math.sign(scrollY-lastY);lastY=scrollY
  clearTimeout(settle);settle=setTimeout(finish,85)
 }
 addEventListener('touchend',()=>{touch=null;finish()},{passive:true})
 addEventListener('touchcancel',()=>{touch=null},{passive:true})
 addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')pressed=true},{passive:true})
 addEventListener('pointerup',()=>{pressed=false;finish()},{passive:true})
 addEventListener('click',e=>{if(e.target.closest('a[href^="#"]'))cancel()},true)
 addEventListener('keydown',e=>{if(['Home','End','Tab','Escape'].includes(e.key))cancel()})
 reduce.addEventListener('change',cancel)
 addEventListener('scene-exit',e=>run(e.detail.index,Math.sign(e.detail.delta)))
 function reset(s){
  s.root.classList.remove('camera-pan')
  if(s.panel){
   s.panel.style.translate=''
   s.panel.style.maskImage=''
  }
  for(const el of s.items){
   el.style.translate=el.style.scale=el.style.rotate=''
  }
 }
 function travel(s,x,y,depth,sign){
  s.root.classList.add('camera-pan')
  const portrait=w<h
  if(s.panel){
   s.panel.style.translate=x+'px '+y+'px'
   // Feather the moving edge of the backdrop without dimming the page at rest.
   const stop=Math.min(6,Math.abs(x)/w*55)
   s.panel.style.maskImage='linear-gradient('+(x>0?'90':'270')+'deg,transparent,#000 '+stop+'%)'
  }
  for(const el of s.items){
   if(el.parentElement.id==='copy')continue
   const near=el.matches('.partners,.photo,.duet,.build-art,.talk-art')
   const factor=near ? .10 : .045
   const shift=(s.panel?0:x)+x*factor
   const rise=(s.panel?0:y)+x/w*Math.min(55,h*.07)*(near?1.2:.9)*sign
   el.style.translate=shift+'px '+rise+'px'
   el.style.scale=String(1+depth*(portrait ? .07 : near ? .15 : .11))
   el.style.rotate=(-sign*depth*(portrait?1.6:2.9))+'deg'
  }
 }
 function paint(){
  frame=0
  const y=scrollY
  if(dirty){
   h=innerHeight;w=document.documentElement.clientWidth
   for(const s of shots){
    const r=s.root.getBoundingClientRect()
    s.top=r.top+y;s.bottom=r.bottom+y
   }
   bounds();dirty=false
  }
  const current=[]
  let depth=0
  if(document.querySelector("dialog[open]"))return
  if(!reduce.matches)for(let i=0;i<shots.length;i++){
   const incoming=shots[i],outgoing=shots[i-1]
   const top=incoming.top-y, end=i===3||i===4?0:72
   // Preserve the hero marquee, then bring the expertise layer in from the side.
   if(top>=h-.75||top<=end+.75)continue
   const sign=i%2===0?1:-1
   const raw=clamp((h-top)/(h-end))
   const p=raw
   depth=Math.sin(Math.PI*p)
   if(outgoing){
    const dy=Math.max(0,h-(outgoing.bottom-y))
    travel(outgoing,-sign*p*w,dy,depth,sign)
    current.push(outgoing)
   }
   travel(incoming,sign*(1-p)*w,i ? end-top : 0,depth,sign)
   current.push(incoming)
   break
  }
  for(const s of previous)if(!current.includes(s))reset(s)
  previous=current
  light.style.opacity=String(depth*depth*.82)
 }
 function queue(){if(!frame)frame=requestAnimationFrame(paint)}
 function resize(){dirty=true;queue()}
 const observer=new ResizeObserver(resize)
 for(const s of shots)observer.observe(s.root)
 observer.observe(document.body)
 addEventListener('resize',resize)
 addEventListener('pageshow',resize)
 addEventListener('scroll',changed,{passive:true})
 document.addEventListener("close",resize,true)
 reduce.addEventListener('change',resize)
 paint()
})()
