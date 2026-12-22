import {corpus} from './season-lab.mjs'
import {legal} from '../shared/rules.js'
import {analyze} from '../engine/review.js'
for(const mode of ['quick','deep']){
 const timings=[],depths=[],labels=[]
 for(const [i,{p,keys}] of corpus(16).entries()){
  const moves=legal(p),begin=performance.now()
  const row=analyze(p,keys,moves[i*13%moves.length],mode)
  timings.push(Math.round(performance.now()-begin))
  depths.push(row.depth);labels.push(row.label)
 }
 console.log(JSON.stringify({mode,timings,depths,labels}))
}