;(()=>{
 const watch=new IntersectionObserver(entries=>{
  for(const entry of entries){
   const section=entry.target
   section.classList.toggle('on-screen',entry.isIntersecting)
   if(entry.isIntersecting)section.dispatchEvent(new Event('sectionvisible'))
  }
 })
 for(const section of document.querySelectorAll('#home,#skills,#projects,#process,#contact'))watch.observe(section)

 const copy=document.getElementById('copy-email'), address=document.querySelector('.talk-address')
 let timer
 copy.onclick=async()=>{
  const status=copy.querySelector('span')
  try{
   await navigator.clipboard.writeText(address.getAttribute('href').slice(7))
   status.textContent='Email copied'
  }catch{
   const range=document.createRange()
   range.setStart(address.firstChild,0)
   range.setEnd(address.firstChild,address.textContent.indexOf(' '))
   const selection=getSelection()
   selection.removeAllRanges()
   selection.addRange(range)
   status.textContent='Select Copy'
  }
  clearTimeout(timer)
  timer=setTimeout(()=>status.textContent='',2400)
 }
})()
