import React,{useRef,useState,useEffect,useLayoutEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {createPortal} from 'react-dom'
import {frame,cancelFrame,motion,MotionConfig,useScroll,useSpring,useTransform,useReducedMotion,useMotionValueEvent} from 'framer-motion'
const el=s=>document.querySelector(s)
const sections=['home','skills','projects','about','process','contact'].map(id=>el('#'+id))
const labels=['Hero','Expertise','Our Work','About','Process','Contact']
function Chrome(){
 const reduce=useReducedMotion()
 const {scrollYProgress,scrollY}=useScroll()
 const scaleX=useSpring(scrollYProgress,{stiffness:280,damping:32,restDelta:.001})
 const [active,setActive]=useState(-1)
 const [scene,setScene]=useState(0)
 const [visible,setVisible]=useState(false)
 const percent=useRef(null),tops=useRef([])
 function measure(){tops.current=sections.map(s=>s.getBoundingClientRect().top+window.scrollY);update()}
 function update(){
  const y=window.scrollY,p=y/Math.max(1,document.documentElement.scrollHeight-innerHeight)
  const positions=tops.current
  const current=f=>p>=.999?5:positions.reduce((last,t,i)=>t<=y+innerHeight*f?i:last,0)
  el('header').classList.toggle('glass-nav',y>36)
  setActive(y<=36?-1:y<260?0:current(.42))
  setScene(current(.45));setVisible(p>=.08)
  const pct=String(Math.round(p*100)).padStart(2,'0')+'%'
  if(percent.current&&percent.current.textContent!==pct)percent.current.textContent=pct
 }
 useMotionValueEvent(scrollY,'change',update)
 useLayoutEffect(()=>{
  measure()
  const observer=new ResizeObserver(measure)
  sections.forEach(s=>observer.observe(s))
  window.addEventListener('resize',measure)
  return()=>{observer.disconnect();window.removeEventListener('resize',measure)}
 },[])
 return <>
 <motion.div className="reading" style={{scaleX:reduce?scrollYProgress:scaleX}}/>
 {createPortal(['Home','Skills','Work','About','Process'].map((name,i)=><a key={name} href={'#'+sections[i].id} aria-current={active===i?'location':undefined}>{active===i&&<motion.span className="current-link" layoutId="active-nav-pill" transition={{type:'spring',stiffness:420,damping:32}}/>}{name}</a>),el('#nav'))}
 <motion.div className="scene-tag" aria-hidden="true" initial={false} animate={{opacity:visible?1:0,y:visible?0:10}} transition={{duration:reduce?0:.25}}>SC 0{scene} · {labels[scene]} · <span ref={percent}/></motion.div>
 </>
}
function Hero(){
 const target=useRef(el('#home'))
 const {scrollYProgress:p}=useScroll({target,offset:['start start','end start']})
 const reduce=useReducedMotion()
 const x=useTransform(p,[0,1],[0,140]),sink=useTransform(p,[0,1],[0,110]),scale=useTransform(p,[0,1],[1,.90]),lift=useTransform(p,[0,1],[0,-65]),y=useTransform(p,[0,1],[0,-90]),rotate=useTransform(p,[0,1],[0,-8])
 useLayoutEffect(()=>{
 const planes=[...document.querySelectorAll('#home .stage')],words=[...document.querySelectorAll('#home h1 text')],role=el('.role'),bird=el('.bird-block')
 let ratio=1
 function paint(){
  const v=x.get()*ratio
  words.forEach((word,i)=>word.style.transform=reduce?'':'translate3d('+(i%2?v:-v)+'px,0,0)')
  planes.forEach(layer=>layer.style.transform=reduce?'':'translate3d(-48%,'+sink.get()+'px,0) scale('+scale.get()+')')
  role.style.transform=reduce?'':'translate3d(0,'+lift.get()+'px,0)'
  bird.style.transform=reduce?'':'translate3d(0,'+y.get()+'px,0) rotate('+rotate.get()+'deg)'
 }
 function resize(){ratio=1900/Math.max(1,el('h1 svg').getBoundingClientRect().width);paint()}
 resize();window.addEventListener('resize',resize)
 const off=p.on('change',()=>frame.render(paint))
 return()=>{off();cancelFrame(paint);window.removeEventListener('resize',resize)}
 },[reduce])
 return reduce?null:createPortal(<Embers/>,target.current)
}
function Embers(){
 const ref=useRef(null)
 useEffect(()=>{
 const canvas=ref.current,ctx=canvas.getContext('2d'),host=el('#home')
 let w,h,frame=0,last=0,px=-500,py=-500
 const rnd=Math.random,particles=Array.from({length:65},()=>({x:rnd(),y:rnd(),dx:0,dy:0,s:.45+rnd(),phase:rnd()*6}))
 function resize(){w=host.clientWidth;h=host.clientHeight;const d=Math.min(devicePixelRatio,1,1300/w);canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0)}
 function move(e){let r=host.getBoundingClientRect();px=e.clientX-r.left;py=e.clientY-r.top}
 function leave(){px=py=-500}
 function burst(e){move(e);particles.forEach(p=>{let x=p.x*w-px,y=p.y*h-py,r=Math.max(1,Math.hypot(x,y)),k=Math.max(0,1-r/420)*17;p.dx+=x/r*k;p.dy+=y/r*k})}
 function tick(now){
 if(now-last<30){frame=requestAnimationFrame(tick);return}
 const dt=Math.min(3,(now-last)/16.667);last=now;ctx.clearRect(0,0,w,h)
 particles.forEach(p=>{
 const x=p.x*w-px,y=p.y*h-py,r=Math.max(1,Math.hypot(x,y)),k=Math.max(0,1-r/115)*.22
 p.dx=(p.dx+x/r*k*dt)*Math.pow(.924,dt);p.dy=(p.dy+y/r*k*dt)*Math.pow(.924,dt)
 p.x=(p.x+(p.dx+.12*Math.sin(now*.0008+p.phase))*dt/w+1)%1;p.y=(p.y+(p.dy-.22*p.s)*dt/h+1)%1
 ctx.globalAlpha=(.25+.16*Math.sin(now*.001+p.phase))*Math.min(1,Math.abs(p.x-.5)*6)
 ctx.fillStyle='#ffb057';ctx.beginPath();ctx.arc(p.x*w,p.y*h,p.s,0,Math.PI*2);ctx.fill()
 })
 frame=requestAnimationFrame(tick)
 }
 resize()
 const observer=new IntersectionObserver(([entry])=>{cancelAnimationFrame(frame);if(entry.isIntersecting)frame=requestAnimationFrame(tick)})
 observer.observe(host);window.addEventListener('resize',resize);host.addEventListener('pointermove',move);host.addEventListener('pointerleave',leave);host.addEventListener('click',burst)
 return()=>{observer.disconnect();cancelAnimationFrame(frame);window.removeEventListener('resize',resize);host.removeEventListener('pointermove',move);host.removeEventListener('pointerleave',leave);host.removeEventListener('click',burst)}
 },[])
 return <canvas aria-hidden="true" ref={ref} className="embers"/>
}
const lines=[['Full-Stack Systems','Real-Time APIs','60fps Motion','Clean Architecture','Database Design','Product Engineering'],['React & TypeScript','Node.js & Express','PostgreSQL & Redis','WebSockets','Framer Motion','Cloud Deploy']]
function Bridge(){
 const target=useRef(el('#marquee')),reduce=useReducedMotion()
 const {scrollYProgress:p}=useScroll({target,offset:['start end','end start']})
 const left=useTransform(p,[0,1],['2%','-26%']),right=useTransform(p,[0,1],['-24%','4%'])
 return createPortal(lines.map((line,i)=><motion.div key={i} className={'belt belt'+i} style={{x:reduce?'-10%':i?right:left}}>{[...line,...line].map((word,j)=><span key={j}>{word}</span>)}</motion.div>),target.current)
}
createRoot(el('#motion-ui')).render(<MotionConfig reducedMotion="user"><Chrome/><Hero/><Bridge/></MotionConfig>)
