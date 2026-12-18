// Local analysis marks use square indices, independent of orientation and supply.
// They never enter a game record, request or search position.
function ink(mark,flipped){
 const point=i=>{
  if(flipped)i=80-i
  return [50+i%9*100,850-Math.floor(i/9)*100]
 }
 const [x,y]=point(mark.start),[u,v]=point(mark.end)
 if(mark.start===mark.end){
  return '<rect x="'+(x-47)+'" y="'+(y-47)+'" width="94" height="94" rx="5" fill="'+(mark.color||'#df394a')+'" fill-opacity=".34" stroke="'+(mark.color||'#c82a39')+'" stroke-width="5"/>'
 }
 // Bend knight arrows along the long leg first.
 const dx=u-x,dy=v-y,knight=Math.abs(dx*dy)===20000
 const a=knight&&Math.abs(dx)===200?u:x,b=knight&&Math.abs(dy)===200?v:y
 const angle=Math.atan2(v-b,u-a),cx=Math.cos(angle),cy=Math.sin(angle)
 const tail='M'+x+' '+y+(knight?' L'+a+' '+b:'')+' L'+(u-32*cx)+' '+(v-32*cy)
 const c=mark.color||'#f48616'
 return '<g fill="'+c+'" opacity=".9"><path d="'+tail+'" fill="none" stroke="'+c+'" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/><path transform="translate('+u+' '+v+') rotate('+(angle*180/Math.PI)+')" d="M-3 0L-39 -23L-35 0L-39 23Z"/></g>'
}
const square=el=>el?.closest?.('#position [data-sq]')
const targetAt=e=>square(document.elementFromPoint(e.clientX,e.clientY))
const indexOf=tile=>tile?Number(tile.dataset.sq):-1
const colorOf=e=>e.shiftKey?'#10aa6b':e.ctrlKey||e.metaKey?'#e13647':e.altKey?'#3074ed':''
const keyOf=m=>m.start*81+m.end

export function boardInput({canDrag,select,drop}){
 const $=s=>document.querySelector(s)
 const marks=new Map()
 let drawing=false,gesture=null,ignoreClick=false,position=null,flipped=false,board=null
 function paint(preview){
  const layer=$('#position .marks')
  if(!layer)return
  let html=''
  for(const m of marks.values())if(!preview||keyOf(preview)!==keyOf(m))html+=ink(m,flipped)
  layer.innerHTML=html+(preview?ink(preview,flipped):'')
  $('[data-do="erase"]').hidden=!marks.size
 }
 function clear(){
  marks.clear();paint()
 }
 function mark(start,end,color){
  const m={start,end,color},key=keyOf(m)
  if(marks.get(key)?.color===color)marks.delete(key)
  else marks.set(key,m)
  paint()
 }
 function finish(){
  const g=gesture
  if(!g)return
  gesture=null
  if(g.sq.hasPointerCapture(g.id))g.sq.releasePointerCapture(g.id)
  g.art?.remove()
  g.sq.classList.remove('held')
  g.over?.classList.remove('dropHere')
  document.body.classList.remove('movingPiece')
  if(g.draw)paint()
 }
 function cancel(){
  if(!gesture)return
  const moved=gesture.art
  ignoreClick=true;finish()
  if(moved)select(-1)
 }
 function reset(){
  finish();marks.clear();drawing=false;board=null;position=null
 }
 function sync(p,flip){
  const next=$('#position .board')
  if(position!==p||board!==next){
   finish()
   if(position!==p)marks.clear()
   board=next;position=p;flipped=flip
   if(!$('#position .marks'))board.insertAdjacentHTML('afterend','<svg class="marks" viewBox="0 0 900 900" aria-hidden="true"></svg>')
   paint()
  }
  board.classList.toggle('drawing',drawing)
  $('[data-do="annotate"]').setAttribute('aria-pressed',String(drawing))
  if(drawing)$('#trace').textContent='Drag for an arrow · tap to mark'
 }
 function toggle(){
  finish();drawing=!drawing;select(-1)
 }
 function click(e,sq){
  if(ignoreClick&&e.detail!==0){ignoreClick=false;return true}
  if(drawing){mark(indexOf(sq),indexOf(sq),colorOf(e));return true}
  if(marks.size)clear()
  return false
 }
 document.addEventListener('contextmenu',e=>{if(square(e.target))e.preventDefault()})
 document.addEventListener('dragstart',e=>{if(square(e.target))e.preventDefault()})
 document.addEventListener('pointerdown',e=>{
  if(gesture||!e.isPrimary)return
  ignoreClick=false
  const sq=square(e.target)
  if(!sq||![0,2].includes(e.button))return
  const start=indexOf(sq),draw=drawing||e.button===2
  if(!draw){
   if(marks.size)clear()
   if(!canDrag(start))return
  }else e.preventDefault()
  gesture={start,sq,draw,id:e.pointerId,x:e.clientX,y:e.clientY,color:colorOf(e),touch:e.pointerType==='touch'}
  try{sq.setPointerCapture(e.pointerId)}catch{}
 })
 document.addEventListener('pointermove',e=>{
  const g=gesture
  if(!g||g.id!==e.pointerId)return
  if(!e.buttons){cancel();return}
  if(g.draw){
   const end=indexOf(targetAt(e)),color=colorOf(e)
   if(g.end!==end||g.color!==color){
    g.end=end;g.color=color;paint(end<0?null:{start:g.start,end,color})
   }
   return
  }
  if(!g.art){
   if(Math.hypot(e.clientX-g.x,e.clientY-g.y)<(g.touch?7:4))return
   if(!canDrag(g.start)){cancel();return}
   select(g.start)
   const art=g.sq.querySelector('.piece')
   if(!art||gesture!==g){cancel();return}
   g.size=g.sq.getBoundingClientRect().width*(g.touch?1.16:.96)
   g.art=art.cloneNode(true)
   g.art.classList.add('dragPiece')
   g.art.style.width=g.size+'px'
   g.sq.classList.add('held')
   document.body.append(g.art)
   document.body.classList.add('movingPiece')
  }
  const x=e.clientX-g.size/2,y=e.clientY-g.size*(g.touch?1.06:.5)
  g.art.style.transform='translate3d('+x+'px,'+y+'px,0)'
  const over=targetAt(e)
  if(over!==g.over){
   g.over?.classList.remove('dropHere')
   g.over=over;over?.classList.add('dropHere')
  }
 })
 document.addEventListener('pointerup',e=>{
  const g=gesture
  if(!g||g.id!==e.pointerId)return
  const end=indexOf(targetAt(e))
  finish()
  if(!g.draw&&!g.art){
   // A fast release may arrive before a coalesced pointermove.
   if(end===g.start||Math.hypot(e.clientX-g.x,e.clientY-g.y)<(g.touch?7:4))return
   if(canDrag(g.start))select(g.start)
  }
  ignoreClick=true
  if(g.draw){
   if(end>=0)mark(g.start,end,colorOf(e)||g.color)
  }else if(end<0||!canDrag(g.start)||!drop(g.start,end))select(-1)
 })
 document.addEventListener('pointercancel',e=>{if(gesture?.id===e.pointerId)cancel()})
 document.addEventListener('lostpointercapture',e=>{
  if(gesture?.id===e.pointerId&&e.target===gesture.sq)cancel()
 })
 window.addEventListener('blur',cancel)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()})
 return {sync,reset,clear,toggle,click,cancel,escape(){finish();ignoreClick=true;clear();drawing=false;select(-1)}}
}
