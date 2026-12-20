// Critically damped motion. Pointer events only update the destination.
function follow(draw){
 const goal=[0,0,0], pos=[0,0,0], speed=[0,0,0]
 let frame=0,last=0
 function tick(now){
  const dt=Math.min(.04,(now-last)/1000)
  last=now
  let active=false
  for(let i=0;i<3;i++){
   const w=i===2?24:16
   const delta=pos[i]-goal[i], c=speed[i]+w*delta, decay=Math.exp(-w*dt)
   pos[i]=goal[i]+(delta+c*dt)*decay
   speed[i]=(speed[i]-w*c*dt)*decay
   if(Math.abs(pos[i]-goal[i])>.00015||Math.abs(speed[i])>.002)active=true
   else{pos[i]=goal[i];speed[i]=0}
  }
  draw(...pos)
  frame=active?requestAnimationFrame(tick):0
 }
 function wake(){if(!frame){last=performance.now();frame=requestAnimationFrame(tick)}}
 return {aim(x,y){goal[0]=x;goal[1]=y;wake()},scroll(t){goal[2]=t;wake()}}
}
const preview=['127.0.0.1','localhost',''].includes(location.hostname)
let choice
try{choice=localStorage.getItem('mesaMotion')}catch{}
const motionOff=choice ? choice==='off' : !preview&&matchMedia('(prefers-reduced-motion: reduce)').matches
document.documentElement.classList.toggle('quiet',motionOff)
const toggle=document.createElement('button')
toggle.className='motionChoice'
const motionLabel=motionOff?'Activar movimiento':'Pausar movimiento'
toggle.setAttribute('aria-label',motionLabel)
toggle.title=motionLabel
toggle.innerHTML=motionLabel.replace(' movimiento','<span> movimiento</span>')
toggle.onclick=()=>{
 try{localStorage.setItem('mesaMotion',motionOff?'on':'off')}catch{}
 location.reload()
}
document.querySelector('header').append(toggle)
if(!motionOff && 'IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
   if(e.isIntersecting){e.target.classList.add('seen');observer.unobserve(e.target)}
 }),{rootMargin:'0px 0px 30px'})
 document.querySelectorAll('.card,.story figure,.story h2').forEach((el,i)=>{
   el.style.setProperty('--wait',i%3*85+'ms')
   el.classList.add('enter');observer.observe(el)
 })
 const layers=[]
 document.querySelectorAll('.card img,article:not(.story)>img,.feature img').forEach(img=>{
   const frame=document.createElement('div')
   frame.className='frame'
   img.before(frame);frame.append(img)
   layers.push(frame)
 })
 const visible=new Set()
 let pending=false
 function render(){
   pending=false
   for(const el of visible){
     const r=el.getBoundingClientRect()
     const t=(innerHeight-r.top-r.height/2)/(innerHeight+r.height)-.5
     el.motion.scroll(t)
   }
 }
 function schedule(){if(!pending){pending=true;requestAnimationFrame(render)}}
 const watch=new IntersectionObserver(entries=>{
   for(const e of entries)e.isIntersecting?visible.add(e.target):visible.delete(e.target)
   schedule()
 })
 layers.forEach(el=>{
   el.motion=follow((x,y,t)=>{
     el.style.setProperty('--side',x+'%')
     el.style.setProperty('--drift',t*11+'%')
   })
   watch.observe(el)
   el.onpointermove=e=>{
     if(e.pointerType==='touch')return
     const r=el.getBoundingClientRect()
     el.motion.aim(((e.clientX-r.left)/r.width-.5)*-3,0)
   }
   el.onpointerleave=()=>el.motion.aim(0,0)
 })
 addEventListener('scroll',schedule,{passive:true})
 addEventListener('resize',schedule)
}
 const topBar=document.querySelector('header')
 function fitStage(){
  document.documentElement.style.setProperty('--headSize',topBar.offsetHeight+'px')
 }
 fitStage()
 if('ResizeObserver' in window)new ResizeObserver(fitStage).observe(topBar)
const stage=document.getElementById('mesa')
if(stage){
 const still=motionOff
 const bed=stage.querySelector('#tabla'),track=stage.parentElement
 const title=stage.querySelector('.introText')
 const shots=[[0,0,16,18,24,34],[2,3,84,18,24,38],[7,5,10,52,19,78],[3,4,90,52,20,68],[6,2,17,84,22,124],[5,7,82,84,21,114],[1,1,32,5,13,18],[8,6,69,6,14,20],[4,8,28,74,17,88]]
 const names=['Crepe Mundi','Chocolatería Circus','Pan y Canela','Sam’s Pizzería','El Barril','El Aldabán','Las vertientes del cacao','Los pasos de los postres','El Parche de Gavo']
 for(let i=0;i<7;i++){
  const slat=document.createElement('div')
  slat.style.cssText='background-position:center '+i*100/6+'%;--offset:'+(i%2?105:-105)+'%;animation-delay:'+Math.abs(i-3)*.11+'s'
  bed.append(slat)
 }
 const items=shots.map(([tile,id,x,y,size,z],i)=>{
  const a=document.createElement('a')
  a.href='historia-'+id+'.html'
  a.title=names[id]
  a.setAttribute('aria-label',names[id])
  a.className='plate'
  a.style.cssText='--x:'+x+'%;--y:'+y+'%;--size:'+size+';--z:'+z+'px;--delay:'+(0.7+i*.34)+'s;--arrival:'+(x<50?-1:1)+';--col:'+tile%3*50+'%;--row:'+Math.floor(tile/3)*50+'%'
  a.append(document.createElement('span'))
  stage.append(a)
  return a
 })
 const invitation=stage.querySelector('.invitation')
 const country=stage.querySelector('.country')
 const panorama=country.querySelector('img')
 if(still)track.after(country)
 const clue=stage.querySelector('#clue')
 const stories=['Tres profesores y una crepería','Los bombones de la abuela','El oficio de empezar el día','Una masa que espera 48 horas','Una receta entre dos','El jardín al anochecer','Mujeres que transforman el cacao','El primer postre en un plato rojo','La hamburguesa que debe saber a carne']
 for(const [i,a] of items.entries()){
  const id=shots[i][1]
  a.removeAttribute('title')
  a.setAttribute('aria-label',names[id]+'. '+stories[id])
  const show=()=>{
   clue.textContent=names[id]+'  ·  '+stories[id]
   stage.classList.add('discover')
  }
  const hide=()=>stage.classList.remove('discover')
  a.onpointerenter=e=>{if(e.pointerType==='mouse')show()}
  a.onpointerleave=hide
  a.onfocus=show
  a.onblur=hide
 }
 function smooth(t){
  t=Math.max(0,Math.min(1,t))
  return t*t*(3-2*t)
 }
 function paint(px,py,phase){
  // One viewport for the original opening, then fade the poster over a fixed photograph.
  const progress=Math.min(1,phase)
  const fade=smooth((phase-1.04)/.54)
  stage.style.opacity=1-fade
  stage.inert=fade>.65
  const out=smooth((progress-.02)/.39)
  const reveal=smooth((progress-.22)/.46)
  const drift=smooth((progress-.19)/.81)
  bed.style.transform='translate3d(0,'+(-out*24)+'px,-70px) scale('+(1.2+out*.16)+')'
  title.style.transform='translate3d(0,'+(-out*75)+'px,0) scale('+(1-out*.13)+')'
  title.style.opacity=1-out
  title.inert=out>.8
  country.inert=reveal<.55
  country.style.opacity=reveal
  panorama.style.transform='scale('+(1.095-.095*drift)+')'
  invitation.style.transform='translate3d(0,'+(1-drift)*82+'px,0)'
  invitation.style.opacity=smooth((progress-.35)/.33)
  clue.style.opacity=out>.1?'0':''
  items.forEach((a,i)=>{
   const [,,x,y,,z]=shots[i]
   const exit=smooth((progress-.015*i)/.36)
   const dx=exit*(x-50)*(3+z*.016),dy=exit*(y-50)*(2+z*.02)
   a.style.opacity=1-exit
   a.inert=exit>.55
   a.style.transform='translate(-50%,-50%) translate3d('+dx+'px,'+dy+'px,'+z+'px) rotate('+(exit*(x<50?-9:9))+'deg)'
  })
 }
 if(!still){
  const motion=follow(paint)
   function measure(){
   const r=track.getBoundingClientRect()
   const bounds=stage.getBoundingClientRect()

   const start=parseFloat(getComputedStyle(stage).top)||0
   motion.scroll(1.6*Math.max(0,Math.min(1,(start-r.top)/Math.max(1,r.height-bounds.height))))
  }
  window.addEventListener('scroll',measure,{passive:true})
  window.addEventListener('resize',measure)
  measure()
 }
 function start(){
  if(document.hidden)return
  document.removeEventListener('visibilitychange',start)
  stage.classList.remove('playing','discover')
  void stage.offsetWidth
  stage.classList.add('playing')
 }
 stage.querySelector('#replay').onclick=()=>{window.scrollTo({top:0,behavior:'instant'});start()}
 if(document.hidden)document.addEventListener('visibilitychange',start)
 else start()
}
const backLink=document.querySelector('.back')
if(backLink && document.referrer && new URL(document.referrer).origin===location.origin && history.length>1){
 backLink.onclick=e=>{if(e.metaKey||e.ctrlKey)return;e.preventDefault();history.back()}
}
for(const watchButton of document.querySelectorAll('.watch')){
 const id=watchButton.dataset.video
 const box=document.createElement('dialog')
 box.className='cinema'
 box.setAttribute('aria-label',watchButton.dataset.name || 'Reproductor de La Mesa Está Servida')
 box.innerHTML='<button autofocus>← Regresar al episodio</button><iframe title="Video del episodio" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe><a target="_blank" rel="noopener" href="https://youtu.be/'+id+'">Si el video no carga, abrir YouTube en otra pestaña ↗</a>'
 document.body.append(box)
 watchButton.onclick=()=>{
  box.showModal()
  box.querySelector('iframe').src='https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&playsinline=1&rel=0'
 }
 box.querySelector('button').onclick=()=>box.close()
 box.onclose=()=>{box.querySelector('iframe').removeAttribute('src');watchButton.focus({preventScroll:true})}
}
const scene=document.querySelector('.scene')
if(scene&&!motionOff&&document.body.classList.contains('area-1')){
 const hero=document.querySelector('article:not(.story)>.frame')||document.querySelector('article:not(.story)>img')
 const motion=follow((x,y,t)=>{
  scene.style.transform='translate3d('+(-x*30)+'px,'+(-y*20-t*76)+'px,0) scale('+(1.07+t*.13)+')'
  if(hero)hero.style.transform='translate3d('+x*13+'px,'+(y*9-t*56)+'px,0)'
 })
 addEventListener('pointermove',e=>{if(e.pointerType!=='touch')motion.aim(e.clientX/innerWidth-.5,e.clientY/innerHeight-.5)})
 document.documentElement.onpointerleave=()=>motion.aim(0,0)
 addEventListener('blur',()=>motion.aim(0,0))
 function update(){motion.scroll(Math.min(1,scrollY/innerHeight))}
 addEventListener('scroll',update,{passive:true})
 addEventListener('resize',update)
 update()
}
