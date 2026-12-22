// Bundled only into the game-scoped, authenticated worker response.
// Retrieve the recorded actions directly. The caller controls speed and resume only.
import {initial,key} from '/shared/rules.js'
self.onmessage=async({data:{mode,start}})=>{
 try{
  const {rule,id,length}=reviewedGame
  let p=initial(rule),keys=[key(p)],i=0
  while(i<length){
   const r=await fetch('/api/moves?id='+encodeURIComponent(id)+'&after='+i,{cache:'no-store'})
   if(!r.ok)throw Error('Replay unavailable')
   const {events}=await r.json()
   if(!events.length||events.length+i>length)throw Error('Incomplete history')
   for(const {m} of events){
    if(i>=start)self.postMessage({i,row:analyze(p,keys,m,mode)})
    const next=step(p,m,keys)
    if(!next||next.end&&i!==length-1)throw Error('Invalid history')
    p=next.q;keys.push(next.k);i++
   }
  }
  self.postMessage({done:true})
 }catch{self.postMessage({error:true})}
}
