(()=>{
const link=document.querySelector('.bird-link'),canvas=link.querySelector('canvas'),ctx=canvas.getContext('2d')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const source=new Image()
source.src='bird.webp'
const sprite=document.createElement('canvas')
sprite.width=1122;sprite.height=1150
const brush=sprite.getContext('2d')
// Remove the connected cream backdrop while retaining the lighter cheek feathers.
function isolate(){
 brush.drawImage(source,0,0)
 const data=brush.getImageData(0,0,1122,1150),p=data.data
 for(let y=0;y<1150;y++){
  for(let direction of [1,-1]){
   let start=direction===1?0:1121
   for(let x=start;x>=0&&x<1122;x+=direction){
    let i=(y*1122+x)*4
    if(p[i+1]<156||p[i]-p[i+1]>65||p[i+2]<120||p[i]<195)break
    p[i+3]=0
   }
  }
 }
 for(let i=0;i<1122*395*4;i+=4){
   p[i+3]*=Math.max(0,Math.min(1,(193-p[i+1])/111))
 }
 brush.putImageData(data,0,0)
}
const head=new Path2D('M120 0H950V530 Q885 656 683 710 Q475 796 270 660 L161 595Z')
// Local eye coordinates follow the brow angles. The lids close along a curve.
const eyes=[[439,563,.278,98],[668,522,-.52,95]]
function shade(x,y,X,Y,stops){
 const g=ctx.createLinearGradient(x,y,X,Y)
 stops.forEach((col,i)=>g.addColorStop(i/(stops.length-1),col))
 return g
}
function line(path,col,w){
 ctx.strokeStyle=col;ctx.lineWidth=w;ctx.lineCap='round';ctx.stroke(path)
}
function disc(x,y,r,color){
 ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()
}
function eye([x,y,angle,r],closed){
 ctx.save();ctx.translate(x,y);ctx.rotate(angle)
 const upper=new Path2D()
 const edge=-14+closed*23
 upper.moveTo(-r,edge);upper.quadraticCurveTo(0,-31+closed*75,r,edge)
 const opening=new Path2D(upper)
 opening.bezierCurveTo(.74*r,72-40*closed,-.72*r,72-40*closed,-r,edge)
 // Feather texture covers the original pupil underneath the articulated lids.
 ctx.save();ctx.beginPath();ctx.ellipse(0,10,r+3,55,0,0,Math.PI*2);ctx.clip()
 ctx.drawImage(sprite,425,360,205,120,-110,-50,220,125)
 ctx.fillStyle=shade(0,-44,0,62,['#26000066','#40020150','#2e0103bd'])
 ctx.fillRect(-115,-48,230,130);ctx.restore()
 if(closed<.97){
 ctx.save();ctx.clip(opening)
 ctx.fillStyle=shade(0,-22,0,53,['#8d594a','#fff5dc','#f4d7c6'])
 ctx.fillRect(-110,-35,220,110)
 ctx.rotate(-angle);ctx.translate(gx*38,gy*19+3)
 const iris=ctx.createRadialGradient(0,0,26,0,0,49)
 iris.addColorStop(0,'#062433');iris.addColorStop(.72,'#287b91');iris.addColorStop(1,'#080e12')
 disc(0,0,49,iris);disc(0,0,32,'#060509');disc(17,-4,7,'#fff');disc(6,6,3,'#fffb')
 ctx.restore();line(opening,'#310c0a',6)
 }
 line(upper,'#180509',10+closed*4)
 ctx.restore()
}
const lens=new Path2D('M30 -51 C45 -76 202 -87 276 -75 Q301 -72 295 -40 L280 19 C266 97 134 109 81 63 Q40 32 30 -51Z')
const metal=['#6d411c','#ffe5a1','#c88037','#845022','#ffdc88','#b76a25']
function glasses(d){
 ctx.save();ctx.translate(547,536+83*d);ctx.rotate(-.153+.028*d)
 const tilt=1-.43*d
 for(const side of [-1,1]){
 ctx.save();ctx.scale(side,1)
 const arm=new Path2D('M286 '+(-48*tilt)+'Q315 '+(-59-d*28)+' 322 '+(-69-d*82))
 line(arm,'#1c100b',16);line(arm,shade(284,0,325,0,metal),7)
 ctx.scale(1,tilt)
 ctx.save();ctx.translate(0,10);line(lens,'#25080066',15);ctx.restore()
 ctx.fillStyle=shade(0,-83,0,88,['#0a0709fc','#171017da','#1e151980','#45211c9c'])
 ctx.fill(lens)
 ctx.save();ctx.clip(lens);ctx.translate(gx*12,gy*5)
 ctx.fillStyle=shade(0,-80,0,32,['#fff4d73c','#fff0'])
 ctx.fill(new Path2D('M0 -100H320V-26Q165 -65 0 27Z'))
 line(new Path2D('M243 -81L143 62'),'#fff1',22)
 line(new Path2D('M266 -81L166 62'),'#fff1',5)
 ctx.restore()
 line(lens,'#1f0f09',14);line(lens,shade(0,-81,0,95,metal),8)
 line(new Path2D('M46 -60 Q147 -83 257 -76'),'#ffe6b5',3)
 disc(280,-56,6,'#ffd58b')
 ctx.restore()
 }
 ctx.scale(1,tilt)
 const bridge=new Path2D('M-38 -25Q0 -53 38 -25 M-32 -52Q0 -62 32 -52')
 line(bridge,'#321606',14);line(bridge,shade(0,-61,0,-20,metal),8)
 ctx.restore()
}
let tx=0,ty=0,gx=0,gy=0,drop=0,clicked=-9999,visible=true,raf=0,last=0
const body=new Path2D('M0 1150V0H1122V1150Z M110 0H950V623L730 646L520 720L110 613Z')
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
function render(now){
 raf=0
 if(!visible)return
 if(now-last<30 && now-clicked>900 && Math.abs(tx-gx)+Math.abs(ty-gy)<.02 && !link.matches(':hover,:focus-visible') && drop<.02 && !reduced.matches){wake();return}
 const still=reduced.matches,t=still?0:now*.001,elapsed=now-clicked
 const delta=Math.min(55,now-last);last=now
 const ease=1-Math.exp(-delta/72)
 gx+=((still?0:tx)-gx)*ease;gy+=((still?0:ty)-gy)*ease
 const active=!still&&(link.matches(":hover, :focus-visible")||elapsed<760)
 drop+=((active?1:0)-drop)*(1-Math.exp(-delta/74))
 const beat=t%4.65
 const blink=elapsed<950||still?0:smooth((beat-2.8)/.095)*smooth((3.07-beat)/.145)
 const wink=smooth((elapsed-95)/110)*smooth((635-elapsed)/188)
 ctx.clearRect(0,0,900,1080);ctx.save();ctx.translate(-94,0)
 ctx.save();ctx.clip(body,'evenodd');ctx.drawImage(sprite,0,0);ctx.restore()
 ctx.translate(550+gx*5,690+Math.sin(t*2)*6-drop*10)
 ctx.rotate(Math.sin(t*1.42)*.024+gx*.034-wink*.071);ctx.translate(-550,-690)
 ctx.save();ctx.clip(head);ctx.drawImage(sprite,0,0);ctx.restore()
 eye(eyes[0],Math.max(blink,wink));eye(eyes[1],blink);glasses(smooth(drop))
 ctx.restore()
 if(visible&&!still)raf=requestAnimationFrame(render)
}
function wake(){if(!raf)raf=requestAnimationFrame(render)}
source.decode().then(()=>{
 const density=Math.min(2,devicePixelRatio+0.5)
 function fit(){
  const width=Math.min(900,Math.max(300,Math.round(canvas.clientWidth*density/5)*5))
  canvas.width=width;canvas.height=width*1.2;ctx.setTransform(width/900,0,0,width/900,0,0)
  wake()
 }
 isolate();fit();new ResizeObserver(fit).observe(canvas);link.classList.add('ready');wake()
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)wake()}).observe(link)
 reduced.onchange=wake
})
window.addEventListener("mousemove",e=>{
 if(!visible)return
 const rect=canvas.getBoundingClientRect()
 tx=Math.tanh((e.clientX-rect.left-rect.width*.5)/130)
 ty=Math.tanh((e.clientY-rect.top-rect.height*.47)/150)
},{passive:true})
document.documentElement.addEventListener('pointerleave',()=>{tx=ty=0})
link.onclick=e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||reduced.matches)return
 e.preventDefault()
 if(performance.now()-clicked<710)return
 clicked=performance.now()
 setTimeout(()=>{document.getElementById('projects').scrollIntoView({behavior:'smooth'});history.replaceState(null,'','#projects')},680)
}
})()
