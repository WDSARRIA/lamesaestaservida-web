(() => {
 const compact = matchMedia('(max-width:850px)')
 const reduce = document.documentElement.classList.contains('quiet')
 const group = document.querySelector('.program')
 if(group){
  const rows = [...group.querySelectorAll('.choice')]
  const panels = [...group.querySelectorAll('.sheet')]
  const out = group.querySelector('output')
  let current=0, timer
  function pick(index){
   clearTimeout(timer)
   current=(index+rows.length)%rows.length
   rows.forEach((row,i)=>{
    const on=i===current
    row.classList.toggle('isCurrent',on)
    row.setAttribute('aria-current',on?'true':'false')
    panels[i].classList.toggle('isCurrent',on)
    panels[i].inert=!on
   })
   out.textContent=String(current+1).padStart(2,'0')+' / '+String(rows.length).padStart(2,'0')
   history.replaceState({...history.state,episode:current},'')
  }
  pick(history.state?.episode??0)
  rows.forEach((row,i)=>{
   row.addEventListener('pointerenter',e=>{
    if(e.pointerType==='mouse'&&!compact.matches){
     clearTimeout(timer)
     timer=setTimeout(()=>pick(i),100)
    }
   })
   row.addEventListener('pointerleave',()=>clearTimeout(timer))
   row.addEventListener('focus',()=>{if(row.matches(':focus-visible'))pick(i)})
   row.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey)return
    if(compact.matches&&current!==i){
     e.preventDefault()
     pick(i)
     group.scrollIntoView({behavior:reduce?'instant':'smooth',block:'start'})
    }else pick(i)
   })
   row.addEventListener('keydown',e=>{
    if(!['ArrowDown','ArrowUp'].includes(e.key))return
    e.preventDefault()
    pick(i+(e.key==='ArrowDown'?1:-1))
    rows[current].focus()
   })
  })
  group.querySelectorAll('[data-move]').forEach(b=>b.onclick=()=>pick(current+Number(b.dataset.move)))
  const sheets=group.querySelector('.sheets')
  let start
  sheets.addEventListener('touchstart',e=>{start=e.touches[0]},{passive:true})
  sheets.addEventListener('touchend',e=>{
   if(!start)return
   const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY
   if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5)pick(current+(dx<0?1:-1))
   start=null
  },{passive:true})
 }
 const leaves=[...document.querySelectorAll('.leaf')]
 let pending
 function expand(leaf){
  clearTimeout(pending)
  for(const item of leaves){
   const active=item===leaf
   item.classList.toggle('wide',active)
   item.querySelector('button').setAttribute('aria-expanded',active)
   item.querySelector('.unfold').inert=!active
  }
 }
 for(const leaf of leaves){
  const btn=leaf.querySelector('button')
  btn.addEventListener('click',()=>expand(leaf))
  btn.addEventListener('focus',()=>{if(btn.matches(':focus-visible'))expand(leaf)})
  leaf.addEventListener('pointerenter',e=>{
   if(e.pointerType==='mouse'&&!compact.matches){
    clearTimeout(pending)
    pending=setTimeout(()=>expand(leaf),150)
   }
  })
  leaf.addEventListener('pointerleave',()=>clearTimeout(pending))
 }
})()
