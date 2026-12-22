// Permanent profile IDs. The four historical budgets are also legacy lookup keys.
export function randomMove(moves,random=Math.random){
 return moves.length?moves[Math.floor(random()*moves.length)]:-1
}
export const BOTS=[
 {id:'alpha',name:'Alpha',level:'Baby',budget:250,rating:100,random:true},
 {id:'beta',name:'Beta',level:'Beginner',budget:1000,rating:400,maxDepth:2,q:0},
 {id:'gamma',name:'Gamma',level:'Intermediate',budget:3500,rating:1000,maxDepth:4,q:2},
 {id:'delta',name:'Delta',level:'Max',budget:8000,rating:null,maxDepth:14,q:2}
]
const variants=[
 // target, depth, tactical extension, node ceiling, random slip, sampling temperature
 [200,1,0,300,.65,120],[300,1,0,300,.33,72],
 // Beta derivatives mix two completed search policies instead of
 // degrading a stronger search by replacing it with a one-ply mistake.
 ...[500,600,700,800,900].map((rating,i)=>[rating,4,2,8000,0,0,(i+1)/5]),
 [1100,5,2,35000,0,0],[1200,5,2,46000,0,0],[1300,6,2,58000,0,0],
 [1400,7,2,70000,0,0],[1500,9,2,86000,0,0]
].map(([rating,maxDepth,q,nodes,slip,temp,focus])=>{
 const family=rating<400?0:rating<1000?1:2
 const base=BOTS[family],n=(rating-base.rating)/100-1
 return {...base,id:base.id+'-'+n,name:base.name+'-'+n,random:false,
  budget:[500,1600,6600][family],rating,maxDepth,q,nodes,slip,temp,...(focus?{focus}:{})}
})
export const LADDER=[...BOTS.slice(0,3),...variants].sort((a,b)=>a.rating-b.rating)
export const PROFILES=[...LADDER,BOTS[3]]
export const botProfile=(budget,id)=>PROFILES.find(b=>b.id===id)??BOTS.find(b=>b.budget===budget)??BOTS[1]
export const botFor=t=>botProfile(t.budget,t.botId)
export const policyVersion='s0.1'
