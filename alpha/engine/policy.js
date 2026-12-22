import {legal,after,key,ending} from '../shared/rules.js'
import {evaluate,search} from './aster.js'
import {randomMove,policyVersion} from '../shared/bots.js'

// At low levels, occasionally play a uniformly sampled move or sample a
// one-ply evaluation. Subtracting the maximum keeps exponentials bounded.
export function samplePolicy(p,keys,temp,rand){
 const moves=legal(p),scores=moves.map(m=>{
  const [child,g]=after(p,m),end=ending(child,[...keys,key(child)],g)
  return end==='checkmate'?100000:end?0:-evaluate(child,g)
 })
 const high=Math.max(...scores)
 const weights=scores.map(s=>Math.exp((s-high)/temp))
 let r=rand()*weights.reduce((a,b)=>a+b,0)
 return moves.find((m,i)=>(r-=weights[i])<=0)??moves.at(-1)
}
export async function playBot(p,keys,b,rand=Math.random){
 const start=performance.now()
 const identity={bot:b.name,botId:b.id,budget:b.budget,policy:policyVersion}
 const slip=b.slip&&rand()<b.slip
 if(b.random||slip||b.maxDepth===1){
  const uniform=b.random||(slip&&b.maxDepth===1)
  const move=uniform?randomMove(legal(p),rand):samplePolicy(p,keys,b.temp,rand)
  return {...identity,move,version:uniform?'Random':'Aster 1.0',selection:uniform?'uniform':'softmax',ms:Math.round(performance.now()-start)}
 }
 const light=b.focus!=null&&rand()>=b.focus
 const plan=light?{ms:1000,nodes:undefined,maxDepth:2,q:0}:{ms:b.budget,nodes:b.nodes,maxDepth:b.maxDepth,q:b.q}
 if(b.budget===Infinity)plan.ms=Infinity
 const result=await search(p,keys,plan)
 return {...identity,...result,selection:'search',plan:light?'beta':b.id}
}
