import {initial,key,step} from '/shared/rules.js'
import {analyze} from '/engine/review.js'
self.onmessage=({data:{rule,moves,mode,start}})=>{
 try{
  let p=initial(rule),keys=[key(p)]
  for(let i=0;i<moves.length;i++){
   if(i>=start)self.postMessage({i,row:analyze(p,keys,moves[i],mode)})
   const r=step(p,moves[i],keys)
   if(!r||r.end&&i!==moves.length-1)throw Error('Invalid history')
   p=r.q;keys.push(r.k)
  }
  self.postMessage({done:true})
 }catch{self.postMessage({error:true})}
}