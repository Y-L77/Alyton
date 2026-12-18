import {search} from '/engine/aster.js'
import {baseline} from '/engine/baseline.js'
self.onmessage=({data})=>{
 const {p,keys,ms,control}=data
 self.postMessage((control?baseline:search)(p,keys,{ms,nodes:Infinity}))
}
