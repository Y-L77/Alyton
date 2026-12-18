import {from,to,key,ending,after,legal,graph} from '../shared/rules.js'
// Frozen reference comparator with plain material, alpha-beta and no extensions.
export function baseline(p,keys,{nodes=5000,maxDepth=8,ms=Infinity}={}){
 let n=0,depth=0,best=legal(p)[0]??-1,score=0,begin=performance.now(),stop={}
 const values=[0,100,320,340,500,740,0,440]
 function go(t,path,d,a,b,h){
  if(n>=nodes||performance.now()-begin>=ms)throw stop
  n++
  const g=graph(t),moves=legal(t,g),end=ending(t,path,g,moves)
  if(end)return [end==='checkmate'?-100000+h:0,-1]
  if(!d)return [t.s*t.b.reduce((v,z)=>v+Math.sign(z)*values[Math.abs(z)],0),-1]
  let v=-Infinity,c=-1
  moves.sort((x,y)=>Math.abs(t.b[to(y)])-Math.abs(t.b[to(x)])||from(x)-from(y))
  for(const m of moves){
   let u=after(t,m,g)[0],r=-go(u,[...path,key(u)],d-1,-b,-a,h+1)[0]
   if(r>v){v=r;c=m}
   a=Math.max(a,r);if(a>=b)break
  }
  return [v,c]
 }
 for(let i=1;i<=maxDepth;i++)try{[score,best]=go(p,keys,i,-Infinity,Infinity,0);depth=i;if(Math.abs(score)>99000||best<0)break}catch(e){if(e!==stop)throw e;break}
 return {version:'Material 1.0',move:best,nodes:n,score,depth,ms:Math.round(performance.now()-begin)}
}
