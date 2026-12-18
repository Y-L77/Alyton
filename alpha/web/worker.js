import {legal,ending} from '/shared/rules.js'
import {botProfile,randomMove} from '/shared/bots.js'
import {search} from '/engine/aster.js'
import {baseline} from '/engine/baseline.js'
self.onmessage=({data})=>{
 const {p,keys,ms,control}=data
 const {random,maxDepth,q}=botProfile(ms)
 if(random&&!control){
  const moves=legal(p)
  const move=ending(p,keys,undefined,moves)?-1:randomMove(moves)
  self.postMessage({move,version:'Random',budget:ms})
  return
 }
 self.postMessage(control?baseline(p,keys,{ms}):search(p,keys,{ms,maxDepth,q}))
}
