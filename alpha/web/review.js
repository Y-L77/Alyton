// Per-tab memory cache. No game or analysis is sent to another service.
const cache=new Map()
export function startReview({game,record,B,esc,history,index,seek,refresh}){
 const count=record.events.length
 let worker=null,rows=[],mode='quick',error=false,preview=0,beat=0
 const key=()=>[game.id,game.rev,game.rule,mode].join('/')
 const stop=()=>{worker?.terminate();worker=null;clearTimeout(beat);beat=0}
 function begin(plan){
  stop();mode=plan;error=false;preview=0
  rows=cache.get(key())||[]
  cache.set(key(),rows)
  if(cache.size>4)cache.delete(cache.keys().next().value)
  if(rows.length===count)return
  worker=new Worker('/review-worker.js',{type:'module'})
  const task=worker
  task.onerror=()=>{if(worker===task){stop();error=true;refresh()}}
  task.onmessage=({data})=>{
   if(task!==worker)return
   if(data.done||data.error){stop();error=!!data.error;refresh();return}
   if(data.i===rows.length)rows.push(data.row)
   if(!beat)beat=setTimeout(function update(){
    if(document.querySelector('#chartScrub:active')){beat=setTimeout(update,120);return}
    beat=0;refresh()
   },160)
  }
  task.postMessage({mode,rule:game.rule,start:rows.length,moves:record.events.map(e=>e.m)})
 }
 function plot(){
  let path='',pen=false
  const x=n=>4+312*n/Math.max(1,count)
  const y=v=>45-40*Math.tanh(v/440)
  for(let j=0;j<rows.length;j++){
   const row=rows[j]
   if(row.score==null){pen=false;continue}
   if(!pen)path+='M'+x(j)+' '+y(row.before)
   path+='L'+x(j+1)+' '+y(row.score)
   pen=true
  }
  return '<div class="trend"><svg viewBox="0 0 320 90" role="img" aria-label="Evaluation history. Above the centre favours White."><path d="M4 45H316" class="mid"/><path d="'+path+'" class="scorePath"/><path d="M'+x(index())+' 1v88" class="cursor"/></svg>'+
   '<input id="chartScrub" aria-label="Review ply" type="range" min="0" max="'+count+'" value="'+index()+'"></div>'
 }
 const value=v=>v==null?'—':Math.abs(v)>99000?'Mate for '+(v>0?'White':'Black'):(v>0?'+':'')+(v/100).toFixed(2)
 const marks=['ECSTATIC','Brilliant','Axiom','OK','Mistake','Blunder']
 function panel(){
  const n=preview||index(),row=rows[n-1],ev=record.events[n-1]
  const swings=rows.map((v,i)=>({...v,i:i+1})).filter(v=>['ECSTATIC','Brilliant','Blunder','Mistake'].includes(v.label))
  const pick=swings.sort((a,b)=>(b.gap||b.loss)-(a.gap||a.loss))[0]
  const label=row?.label||(row?.forced?'Only legal move':row?'Uncertain':n?'Pending':'Start')
  const heading=n?(n%2?'White':'Black')+' · '+esc(ev.label):'Initial position'
  const line=row?.line?.map(s=>s.slice(0,2)+'–'+s.slice(2)).join('   ')
  const waiting=error?'Interrupted':worker?'Reading':rows.length===count?'Complete':'Paused'
  const namesPct=rows.filter(x=>x.label==='Axiom').length
  const overview=count?'<div class="reviewMeta"><span>'+waiting+' · '+rows.length+' / '+count+'</span>'+B('reviewRun',worker?'Pause':rows.length===count?'Run '+(mode==='quick'?'deep':'quick'):'Resume','link')+'</div>':'<p>The game ended before a move was played.</p>'
  return '<section class="sidebox review"><div class="reviewTitle"><p class="kicker">Aster · '+mode+' · Experimental</p><h1>Game Review</h1>'+overview+'</div>'+
    (count?'<div class="reviewInner"><div class="axis"><span>White ↑</span><strong>'+value(n?row?.score:rows[0]?.before)+'</strong><span>Black ↓</span></div>'+plot()+
    '<div class="reviewMove"><b>'+heading+'</b><span class="grade grade'+marks.indexOf(label)+'">'+label+'</span></div>'+
    (n?'<div class="networkDelta"><span>+'+ev.gain+' linked</span><span>−'+ev.loss+' lost</span><span>'+ev.cut+' cut</span></div>':'')+
    (row?.line?.length?'<p class="variation">'+(row.suggest===ev.m?'Played line':'Try instead')+' · depth '+row.depth+'<br><b>'+esc(line)+'</b></p>'+
     (row.suggest!==ev.m?B('reviewShow',preview?'Return to move':'Show alternative','link'):''):'')+
    history()+
    '<div class="reviewSummary">'+(rows.length?namesPct+' Axiom · '+swings.length+(swings.length===1?' highlight':' highlights'):'Analyzing on this device')+
    (pick?B('seek','Ply '+pick.i+' · '+pick.label,'link','data-to="'+pick.i+'"'):'')+'</div></div>':'')+
    '<details class="reviewNote"><summary>About this analysis</summary><p>Aster searches a few moves ahead. Its scores have seen little testing against competitive human play. Review supply links, material, piece activity and king safety with these suggestions. Scores are approximate pawn units from White’s perspective. The graph compresses large swings. Labels and lines can change at greater depth.</p><p>Quick review checks ordinary moves. Deep review also checks exceptional combinations against alternatives. Uncertain means there was too little evidence.</p></details>'+
    '<a class="subtle" href="#games">Back to games</a></section>'
 }
 begin('quick')
 return {panel,stop,highlight:()=>preview?rows[preview-1]?.suggest??-1:-1,
  clearPreview(){preview=0},
  handle(op){
   if(op==='reviewRun'){
    if(worker)stop()
    else begin(rows.length===count?(mode==='quick'?'deep':'quick'):mode)
    refresh()
   }
   if(op==='reviewShow'){
    const n=preview||index()
    preview=preview?0:n
    seek(preview?n-1:n,true)
   }
  }}
}
