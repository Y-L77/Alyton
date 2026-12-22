import {botProfile} from '/shared/bots.js'
import {playBot} from '/engine/policy.js'
import {baseline} from '/engine/baseline.js'
self.onmessage=async({data})=>{
 const {p,keys,ms,control,botId}=data
 self.postMessage(control?baseline(p,keys,{ms}):await playBot(p,keys,botProfile(ms,botId)))
}
