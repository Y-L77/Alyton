import {botProfile} from '/shared/bots.js'
import {search} from '/engine/aster.js'
import {baseline} from '/engine/baseline.js'
self.onmessage=({data})=>{
 const {p,keys,ms,control}=data
 const {maxDepth,q}=botProfile(ms)
 self.postMessage(control?baseline(p,keys,{ms}):search(p,keys,{ms,maxDepth,q}))
}
