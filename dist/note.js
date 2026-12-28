(()=>{
 const sheet=document.querySelector('#about .sheet')
 if(!sheet||!window.IntersectionObserver||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const observer=new IntersectionObserver(([entry])=>{
   if(!entry.isIntersecting)return
   observer.disconnect()
   const title=sheet.querySelector('h2')
   title.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:850,easing:'ease-out'})
 },{threshold:.14})
 observer.observe(sheet)
})()

// Drifting amber dust behind the About portrait
;(() => {
  const canvas = document.querySelector('#about .dust')
  const ctx = canvas?.getContext('2d')
  if (!ctx) return
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let width, height, frame, visible = false
  const motes = Array.from({length: innerWidth<760?55:125}, () => ({
    x: .04 + Math.random() * .92,
    phase: Math.random(),
    period: 5600 + Math.random() * 8300,
    rise: .25 + Math.random() * .74,
    drift: 4 + Math.random() * 13,
    angle: Math.random() * 2 * Math.PI,
    radius: .45 + Math.random() ** 3 * 1.05,
    light: .24 + Math.random() * .61
  }))
  let previous=-100
  function draw(t) {
    if(visible&&!reduced.matches&&t-previous<31){frame=requestAnimationFrame(draw);return}
    previous=t
    ctx.clearRect(0, 0, width, height)
    for (const p of motes.slice(0, Math.ceil(width / 4))) {
      const age = (p.phase + t / p.period) % 1
      const x = p.x * width + p.drift * Math.sin(p.angle + age * 4)
      const y = height * (.99 - p.rise * age)
      const alpha = p.light * Math.sin(Math.PI * age) * (1 - age * .65) * Math.sin(Math.PI * p.x)
      ctx.globalAlpha = alpha * .22
      ctx.fillStyle = '#ff8d1c'
      ctx.beginPath()
      ctx.arc(x, y, p.radius * 2.5, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalAlpha = alpha
      ctx.fillStyle = '#ffce77'
      ctx.beginPath()
      ctx.arc(x, y, p.radius, 0, Math.PI * 2)
      ctx.fill()
    }
    if (visible && !reduced.matches) frame = requestAnimationFrame(draw)
  }
  function refresh() {
    cancelAnimationFrame(frame)
    if (!visible) return
    width = canvas.clientWidth
    height = canvas.clientHeight
    const ratio = Math.min(devicePixelRatio, 2)
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    draw(performance.now())
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    refresh()
  }).observe(canvas)
  new ResizeObserver(refresh).observe(canvas)
  reduced.addEventListener('change', refresh)
})()
