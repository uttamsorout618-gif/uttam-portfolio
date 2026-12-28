;(()=>{
 const root=document.querySelector('#contact')
 const portrait=root.querySelector('.talk-duo')
 const eyes=portrait.querySelectorAll('image')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const canvas=root.querySelector('canvas'),ctx=canvas.getContext('2d')
 const motes=Array.from({length:innerWidth<760?48:110},()=>[Math.random(),Math.random(),6500+Math.random()*9000,Math.random()**2,.4+Math.random()])
 let visible=false,frame,w,h
 let previous=-100
 function draw(t){
  if(visible&&!reduced.matches&&t-previous<31){frame=requestAnimationFrame(draw);return}
  previous=t
  ctx.clearRect(0,0,w,h)
  for(const [x,p,s,reach,r] of motes){
   const age=(p+t/s)%1
   ctx.globalAlpha=Math.sin(age*Math.PI)*(.25+.35*r)
   ctx.fillStyle='#ffb04a'
   ctx.beginPath()
   ctx.arc(x*w+13*Math.sin(age*5+p*18),h*(.98-age*(.19+.81*reach)),r,0,2*Math.PI)
   ctx.fill()
  }
  if(visible&&!reduced.matches)frame=requestAnimationFrame(draw)
 }
 function refresh(){
  cancelAnimationFrame(frame)
  if(!visible)return
  w=canvas.clientWidth;h=canvas.clientHeight
  const ratio=Math.min(2,devicePixelRatio)
  canvas.width=w*ratio;canvas.height=h*ratio
  ctx.setTransform(ratio,0,0,ratio,0,0)
  draw(performance.now())
 }
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;refresh()}).observe(canvas)
 new IntersectionObserver(([e])=>document.body.classList.toggle('contact-end',e.isIntersecting)).observe(root.querySelector('footer'))
 new ResizeObserver(refresh).observe(canvas)
 reduced.addEventListener('change',refresh)
 document.addEventListener('pointermove',e=>{
  if(!visible||reduced.matches||e.pointerType==='touch')return
  const box=portrait.getBoundingClientRect()
  const dx=(e.clientX-box.left)/box.width*1024-731
  const dy=(e.clientY-box.top)/box.height*1536-664
  const d=Math.max(350,Math.hypot(dx,dy))
  eyes.forEach(eye=>eye.style.transform='translate('+6*dx/d+'px,'+2.4*dy/d+'px)')
 },{passive:true})
 document.documentElement.addEventListener('pointerleave',()=>eyes.forEach(eye=>eye.style.transform='none'))
})()
