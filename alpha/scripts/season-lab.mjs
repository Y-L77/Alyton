// Synthetic positions only. No database, authentication or player games.
import {initial,step,legal,key} from '../shared/rules.js'
import {LADDER,randomMove} from '../shared/bots.js'
import {playBot,samplePolicy} from '../engine/policy.js'
import {search} from '../engine/aster.js'
import assert from 'node:assert/strict'
function rng(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
export function corpus(count=12,seed=492011){
 const states=[]
 for(let i=0;i<count;i++){
  const random=rng(seed+i)
  let p=initial(),keys=[key(p)]
  for(let n=0;n<18+i%4*12;n++){
   let moves=legal(p)
   if(!moves.length)break
   const r=step(p,randomMove(moves,random),keys)
   if(r.end)break
   if(n>9&&i%2&&moves.some(m=>p.b[m%81]))break
   p=r.q;keys.push(r.k)
  }
  states.push({p,keys})
 }
 return states
}
if(process.argv[1].endsWith('season-lab.mjs')){
 const states=corpus(+process.argv[2]||12,+process.argv[5]||492011)
 const options={maxDepth:+process.argv[3]||3,q:1,ms:Infinity}
 const references=states.map(({p,keys})=>search(p,keys,options))
 const cache=states.map(()=>new Map()),policies=states.map(()=>new Map())
 const bots=[...LADDER,{name:'one-ply greedy'},{name:'softmax 100'}]
 for(const b of bots){
  if(process.argv[4]&&!b.name.startsWith(process.argv[4]))continue
  const draws=b.random||b.slip||b.focus||!b.id?4:1
  let regret=0,errors=0,total=0,depth=0,seconds=0
  for(let i=0;i<states.length;i++){
   const {p,keys}=states[i],moves=legal(p)
   for(let j=0;j<draws;j++){
    const rand=rng(130491+i*1297+j*91373)
    const t=performance.now()
    // Replay identical deterministic Beta arms to avoid re-searching.
    const arm=b.focus?(rng(130491+i*1297+j*91373)()<b.focus?'full':'light'):null
    let result=arm&&policies[i].get(arm)||(b.id?await playBot(p,keys,{...b,budget:Infinity},rand):{move:samplePolicy(p,keys,b.name==='softmax 100'?100:.001,rand)})
    if(arm)policies[i].set(arm,result)
    seconds+=(performance.now()-t)/1000
    const m=result.move
    assert(moves.includes(m))
    if(!cache[i].has(m))cache[i].set(m,search(p,keys,{...options,only:m}).score)
    const loss=Math.max(0,references[i].score-cache[i].get(m))
    regret+=Math.min(600,loss);errors+=+(loss>=150)
    depth+=result.depth||0;total++
   }
  }
  console.log(JSON.stringify({bot:b.name,total,errors,meanLoss:+(regret/total).toFixed(1),meanSearchDepth:+(depth/total).toFixed(2),seconds:+seconds.toFixed(2)}))
 }
}
