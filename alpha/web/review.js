import {avatar,icon} from '/art.js'
import {from,to,coord,TYPES} from '/shared/rules.js'

// Keep completed rows in this tab only. Route entry always checks server access first.
const cache=new Map()
const grades=['ECSTATIC','Brilliant','Axiom','OK','Mistake','Blunder']
const glyphs=[
 '<path fill="currentColor" stroke="none" d="M10 1.8 12.8 9l7.2 2.8-7.2 2.8L10 22l-2.8-7.4L1 12l6.2-3zM19 1l1.3 3.1L23 5.3l-2.7 1L19 9.1l-1.1-2.8-3.1-1L17.9 4z"/>',
 '<path d="M9 5.5 8 14m8-8.5L15 14m-7.5 4.4h.1m6.9 0h.1" stroke-width="3.25"/>',
 '<path d="m4 18 8-13 8 13z" stroke-width="2.3"/><path d="M8 13h8" stroke-width="2"/>',
 '<path d="m5.4 12.2 4.5 4.6 8.7-9.3" stroke-width="3.1"/>',
 '<path d="M8 8c.5-4.7 9.5-4 8 1.2-.7 2.3-4.2 2.2-4.2 5m-.1 4.3h.05" stroke-width="3.1"/>',
 '<path d="M3.7 8c.3-4.3 7-3.8 6 .7-.5 2.1-3 2.5-3 5.2m-.1 4.2h.05M14 8c.3-4.3 7-3.8 6 .7-.5 2.1-3 2.5-3 5.2m-.1 4.2h.05" stroke-width="2.7"/>'
]
function seal(n){
 if(n<0)return ''
 return '<i class="seal grade'+n+'" title="'+grades[n]+'" role="img" aria-label="'+grades[n]+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+glyphs[n]+'</svg></i>'
}
function score(v){return v==null?'—':Math.abs(v)>99000?'Mate for '+(v>0?'White':'Black'):(v>0?'+':'')+(v/100).toFixed(2)}
function explain(ev,row){
 if(!ev)return 'Step through the game or pick a move category.'
 if(!row)return 'Aster is still checking this move.'
 if(row.forced)return 'This was the only legal move.'
 if(ev.label.endsWith('#'))return 'Checkmate. The king has no escape.'
 const tips=[]
 if(ev.jump)tips.push('Golden Knight jump')
 else if(ev.swap)tips.push('General exchange')
 else if(ev.castle)tips.push('Castled')
 else if(ev.cap)tips.push('Captured a '+TYPES[ev.cap].toLowerCase())
 else if(ev.check)tips.push('Check')
 if(ev.cut)tips.push(ev.cut+' enemy '+(ev.cut===1?'piece':'pieces')+' cut off')
 if(ev.gain)tips.push(ev.gain+' reconnected')
 if(ev.loss)tips.push(ev.loss+' lost supply')
 if(tips.length)return tips.join(' · ')
 if(!row.label)return 'Too little evidence to grade this move.'
 if(row.label==='Axiom')return 'The position held up across both searches.'
 if(row.label==='Brilliant')return 'Aster sees compensation for the offered piece.'
 if(row.label==='OK')return 'No major loss appeared in this line.'
 if(row.label==='ECSTATIC')return 'Aster found a decisive supply tactic.'
 return 'Compare the alternative on the board.'
}
export function startReview({game,record,B,esc,history,status,index,seek,refresh}){
 const count=record.events.length
 let worker=null,rows=[],mode='quick',error=false,preview=0,beat=0,showMoves=false
 const key=()=>[game.id,game.rev,game.rule,mode].join('/')
 const stop=()=>{worker?.terminate();worker=null;clearTimeout(beat);beat=0}
 function begin(plan){
  stop();mode=plan;error=false;preview=0
  rows=cache.get(key())||[]
  cache.set(key(),rows)
  if(cache.size>4)cache.delete(cache.keys().next().value)
  if(rows.length===count)return
  worker=new Worker('/api/review-worker.js?id='+encodeURIComponent(game.id),{type:'module',credentials:'same-origin'})
  const task=worker
  task.onerror=()=>{if(worker===task){stop();error=true;refresh()}}
  task.onmessage=({data})=>{
   if(task!==worker)return
   if(data.done||data.error){stop();error=!!data.error||rows.length!==count;refresh();return}
   if(data.i===rows.length)rows.push(data.row)
   if(!beat)beat=setTimeout(()=>{beat=0;refresh()},320)
  }
  task.postMessage({mode,start:rows.length})
 }
 const result=game.result==='1-0'?0:game.result==='0-1'?1:-1
 function showBoard(){
  if(matchMedia('(max-width:900px)').matches)document.getElementById('table')?.scrollIntoView({block:'nearest'})
 }
 const grade=i=>grades.indexOf(rows[i]?.label)
 function person(player,side){
  const outcome=result<0?'drawn':side===result?'won':'lost'
  return '<div class="contender '+outcome+'"><div class="portraitRing">'+avatar(player.avatar)+
   (outcome==='won'?'<span class="winnerMark">'+icon('crown',16)+'</span>':'')+
   '</div><b title="'+esc(player.name)+'">'+esc(player.name)+'</b><strong>'+
   (Number.isFinite(player.rating)?player.rating+' <small>Elo</small>':'Unrated')+
   '</strong><small>'+(side?'Black':'White')+' · '+(outcome==='drawn'?'Draw':outcome==='won'?'Won':'Lost')+'</small></div>'
 }
 const faces='<div class="duel">'+person(game.players[0],0)+'<div class="verdict"><span>'+
  (result===0?'1 – 0':result===1?'0 – 1':'½ – ½')+'</span><small>'+esc(status(game.reason)||'Final')+
  '</small></div>'+person(game.players[1],1)+'</div>'
 function pick(group,seat){
  return rows.map((r,i)=>grade(i)===group&&i%2===seat?i+1:0).filter(Boolean)
 }
 function tally(group,seat){
  const hits=pick(group,seat),chosen=hits.includes(preview||index())
  return hits.length?B('reviewPick',hits.length,'gradeCount'+(chosen?' active':''),'data-seat="'+seat+'" data-grade="'+group+'" aria-label="'+(seat?'Black':'White')+' · '+hits.length+' '+grades[group]+' · Jump to move"'):
   '<span class="noneYet">'+(rows.length?'0':'–')+'</span>'
 }
 function summary(){
  return '<div class="tallies">'+grades.map((g,j)=>'<div class="tally grade'+j+'">'+tally(j,0)+
   '<div class="className">'+seal(j)+g+'</div>'+tally(j,1)+'</div>').join('')+'</div>'
 }
 function focus(){
  const n=preview||index(),ev=record.events[n-1],row=rows[n-1],j=grade(n-1)
  const title=ev?Math.ceil(n/2)+(n%2?'. ':'… ')+esc(ev.label):'Starting position'
  const alt=row?.suggest!=null&&row.suggest!==ev?.m
  const tip=alt?B('reviewShow',preview?'Back to move':'Try '+coord(from(row.suggest))+'–'+coord(to(row.suggest))+' '+icon('step',14),'link tryLine'):''
  return '<div class="focusMove grade'+j+'"><div class="moveName">'+seal(j)+'<b>'+title+'</b>'+
   '<span>'+(j>=0?grades[j]:row?.forced?'Forced':row?'Ungraded':'')+'</span></div>'+
   '<div class="lesson"><span>'+esc(explain(ev,row))+'</span>'+tip+'</div></div>'
 }
 function panel(){
  const row=rows[(preview||index())-1],ready=rows.length===count
  const state=error?'Interrupted':worker?'Reviewing':ready?'Complete':'Paused'
  const run=B('reviewRun',worker?'Pause':ready?(mode==='quick'?'Deep review':'Quick review'):error?'Retry':'Resume','link')
  const main=showMoves?'<div class="moveScroll">'+history(i=>seal(grade(i)),false)+'</div>':summary()
  return '<section class="sidebox review"><div class="reviewTitle"><h1>Game Review</h1>'+
   B('reviewList',icon(showMoves?'eye':'list',16)+(showMoves?'Summary':'Moves'),'link switchView','aria-pressed="'+showMoves+'"')+'</div>'+
   faces+main+focus()+
   '<div class="stepper">'+B('first',icon('first',16),'tool','aria-label="Start position"')+
   B('prev',icon('prev',19),'tool','aria-label="Previous move"'+(!index()?' disabled':''))+
   '<span>'+index()+' / '+count+'</span>'+B('next',icon('step',19),'tool','aria-label="Next move"'+(index()===count?' disabled':''))+
   B('last',icon('last',16),'tool','aria-label="Last move"')+'</div>'+
   '<div class="reviewMeta"><span>'+state+' · '+(mode==='quick'?'Quick':'Deep')+(ready?'':' · '+rows.length+'/'+count)+'</span>'+run+'</div>'+
   (ready&&mode==='quick'?'<p class="deepHint">Deep review checks for Brilliant and ECSTATIC.</p>':'')+
   (error?'<p class="reviewError">Review interrupted. Retry or reopen from Games to check access.</p>':'')+
   '<details class="reviewNote"><summary>About this experimental review</summary>'+
   (row?.line?.length?'<p>White’s evaluation '+score(row.score)+' · depth '+row.depth+'<br>Suggested line · '+esc(row.line.join('  '))+'</p>':'')+
   '<p>Tap a number to visit those moves. Deep review also checks for Brilliant and ECSTATIC. Aster may leave forced moves and short searches ungraded, so totals can differ from the move count.</p>'+
   '<p>Scores are estimates in pawn units. Aster checks supply, mobility, material and king safety with limited search. Grades can change with depth and have little human calibration. Elo shows the starting rating when recorded. Older games may show a current rating.</p></details></section>'+
   '<a class="subtle returnGames" href="#games">Back to games</a>'
 }
 function decorate(position){
  if(!position)return
  const n=index(),ev=record.events[n-1],j=preview?-1:grade(n-1)
  const compact=document.querySelector('.reviewCompact')
  if(compact&&compact.dataset.key!==[n,j,preview].join('/')){
   compact.dataset.key=[n,j,preview].join('/')
   compact.innerHTML=B('reviewBack',icon('prev',18),'tool','aria-label="Previous reviewed move"'+(!n?' disabled':''))+
    '<b>'+seal(j)+(preview?'Alternative':ev?esc(ev.label):'Start')+'</b>'+
    B('reviewNext',icon('step',18),'tool','aria-label="Next reviewed move"'+(n===count?' disabled':''))
  }
  for(const tile of position.querySelectorAll('[data-badge]')){
   if(j>=0&&tile.dataset.badge===n+'-'+j&&tile.querySelector('.seal'))continue
   tile.querySelector('.seal')?.remove();delete tile.dataset.badge
  }
  for(const sq of position.querySelectorAll('[data-tone]'))delete sq.dataset.tone
  if(j<0||!ev)return
  const a=position.querySelector('[data-sq="'+from(ev.m)+'"]'),b=position.querySelector('[data-sq="'+to(ev.m)+'"]')
  if(!a||!b)return
  a.dataset.tone=b.dataset.tone=j
  if(!b.dataset.badge){b.dataset.badge=n+'-'+j;b.insertAdjacentHTML('beforeend',seal(j))}
 }
 begin('quick')
 return {panel,decorate,stop,highlight:()=>preview?rows[preview-1]?.suggest??-1:-1,
  clearPreview(){preview=0},
  handle(op,d){
   if(op==='reviewBack'||op==='reviewNext'){seek(index()+(op==='reviewBack'?-1:1));return}
   if(op==='reviewRun'){
    if(worker)stop()
    else{
     if(preview)seek(preview)
     begin(rows.length===count?(mode==='quick'?'deep':'quick'):mode)
    }
    refresh()
   }else if(op==='reviewList'){showMoves=!showMoves;refresh()}
   else if(op==='reviewShow'){
    const n=preview||index()
    preview=preview?0:n
    seek(preview?n-1:n,true);showBoard()
   }else if(op==='reviewPick'){
    const hits=pick(+d.grade,+d.seat)
    if(hits.length)seek(hits.find(n=>n>(preview||index()))||hits[0]);showBoard()
   }
  }}
}
