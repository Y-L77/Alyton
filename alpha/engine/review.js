import {search,evaluate} from './aster.js'
import {step,legal,after,to,uci} from '../shared/rules.js'

export const reviewPlans={
 quick:{maxDepth:2,q:1,nodes:1200,ms:170},
 deep:{maxDepth:4,q:2,nodes:11000,ms:950}
}
const safeScore=n=>Math.max(-1500,Math.min(1500,n))
function traceLine(p,pv){
 const moves=[]
 for(const m of pv){
  if(!legal(p).includes(m))break
  moves.push(uci(m));p=after(p,m)[0]
 }
 return moves
}
export function classify({depth,loss,stable,sacrifice,distinct,advantage,gap,forced,verifiedLine,principal}){
 if(depth<2||!Number.isFinite(loss)||forced)return ''
 if(loss>=180)return 'Blunder'
 if(loss>=70)return 'Mistake'
 if(loss>24||!stable)return 'OK'
 if(principal&&depth>=3&&gap>=135&&advantage>=100&&verifiedLine){
  if(distinct)return 'ECSTATIC'
  if(sacrifice)return 'Brilliant'
 }
 return 'Axiom'
}
// Search the actual move and the unrestricted root at the same completed
// depth and tactical horizon. No use of static scores as substitute labels.
export function analyze(p,keys,m,mode='quick'){
 const plan=reviewPlans[mode],best=[],actual=[]
 const played=step(p,m,keys)
 if(!played)throw Error('Illegal move in replay')
 const {event:e,q}=played
 const root=search(p,keys,{...plan,trace:best})
 const forced=legal(p).length===1
 const follow=root.move===m?null:search(p,keys,{...plan,only:m,trace:actual})
 const depth=follow?Math.min(actual.length,best.length):best.length
 const base={depth,side:p.s,move:e.label,gain:e.gain,lossOfSupply:e.loss,cut:e.cut,
  nodes:root.nodes+(follow?.nodes||0),forced,played:m}
 if(!depth)return {...base,label:'',score:null}
 const b=best[depth-1],a=follow?actual[depth-1]:b
 if(!a||!b||a.pv[0]!==m||b.score<a.score)return {...base,label:'',score:null}
 const loss=safeScore(b.score)-safeScore(a.score)
 const prior=best[depth-2],previous=(follow?actual:best)[depth-2]
 const stable=!!prior&&Math.abs(safeScore(prior.score)-safeScore(b.score))<=90&&
   Math.abs(safeScore(previous.score)-safeScore(a.score))<=90
 const principal=b.pv[0]===m&&prior?.pv[0]===m
 const distinct=(e.jump||e.swap||e.cut>=2)&&(e.cut>=1||e.gain>=2)
 const answer=a.pv[1]
 const offered=answer==null?0:q.b[to(answer)]*p.s
 const sacrifice=offered>1&&offered!==6&&offered!==8&&!e.cap&&to(answer)===to(m)
 let gap=0,verifiedLine=false
 // Elite labels require a completed best-other search, the same unique
 // choice at two depths, and a legal reply and continuation in the PV.
 const advantage=Math.min(safeScore(a.score),safeScore(a.score)-safeScore(evaluate(p)))
 if(mode==='deep'&&depth>=3&&stable&&principal&&!forced&&advantage>=100&&(sacrifice||distinct)&&a.pv.length>=3){
  const other=[]
  const alt=search(p,keys,{...plan,maxDepth:depth,exclude:m,trace:other})
  base.nodes+=alt.nodes
  if(other.length===depth){
   gap=Math.min(safeScore(b.score)-safeScore(alt.score),safeScore(prior.score)-safeScore(other[depth-2].score))
   verifiedLine=traceLine(p,a.pv.slice(0,3)).length===3&&a.pv[1]===previous.pv[1]
  }
 }
 const label=classify({depth,loss,stable,sacrifice,distinct,advantage,gap,forced,verifiedLine,principal})
 return {...base,label,loss,stable,gap,advantage,distinct,sacrifice,
  score:a.score*p.s,before:b.score*p.s,suggest:b.pv[0],line:traceLine(p,b.pv.slice(0,4))}
}
