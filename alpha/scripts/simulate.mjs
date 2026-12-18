import {initial,pack,step,key} from '../shared/rules.js'
import {search} from '../engine/aster.js'
import {baseline} from '../engine/baseline.js'
const [games=2,nodes=250,limit=100]=process.argv.slice(2).map(Number)
for(let i=0;i<games;i++){
 let p=initial(),keys=[key(p)],events=[],end=''
 for(let j=0;j<limit&&!end;j++){
  const fn=(j+i)%2?baseline:search
  const info=fn(p,keys,{nodes,ms:Infinity})
  const r=step(p,info.move,keys,info)
  if(!r)throw Error('Illegal action')
  p=r.q;keys.push(r.k);events.push(r.event);end=r.end
 }
 console.log(JSON.stringify({format:'alyton-simulation/1',rule:'golden-0.4',start:pack(initial()),nodes,limit,events,end:end||'censored',winner:end==='checkmate'?-p.s:null}))
}
