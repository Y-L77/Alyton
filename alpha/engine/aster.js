import {attacks,graph,candidates,from,to,inCheck,after,key,jumps,file,rank} from '../shared/rules.js'
export const VERSION='Aster 1.0'
const V=[0,100,324,345,496,706,0,425]
const MATE=100000
export function evaluate(p,g=graph(p)){
 const links=new Uint8Array(81),threat=new Uint8Array(162),b=p.b
 const pressure=[0,0]
 for(const [a,z] of g.edges){links[a]++;links[z]++}
 let v=0
 for(let i=0;i<81;i++)if(b[i]){
  const a=Math.abs(b[i]),s=Math.sign(b[i]),side=s===1?0:81
  let worth=V[a],mob=0
  attacks(p,i,j=>{
   if(g.active[i])threat[side+j]++
   if(!b[j]||b[j]*s<0&&g.active[i])mob++
  })
  let mid=8-Math.abs(file(i)-4)-Math.abs(rank(i)-4)
  if(a===1){
   const y=s===1?rank(i):8-rank(i)
   worth+=y*y*2+mid*2
   if(y===7&&!b[i+9*s]&&i+9*s!==p.r)worth+=108
  }else if(a!==6)worth+=mob*(a===4?2:4)+mid*(a===2||a===7?6:2)
  if(a!==6){
   if(!g.on[i]){
    const access=jumps[i].some(x=>jumps[p.r].includes(x)&&!b[x])
    worth-=Math.round(V[a]*(p.f[i]?(p.s===s?.10:.18):.32))+(access?0:13)
   }else worth+=Math.min(4,links[i])*5+(g.seed[i]?8:0)
   if(!links[i]&&g.seed[i])worth-=12
  }
  v+=s*worth
 }
 for(let i=0;i<81;i++)if(b[i]){
  const a=Math.abs(b[i]),s=Math.sign(b[i]),side=s===1?0:81
  if(threat[81-side+i]){
   if(a===6)v-=s*52
   else{
    const loose=!threat[side+i],penalty=loose?V[a]*(s===p.s?.09:.37):25
    v-=s*Math.round(a===7?penalty*.38:penalty)
    if(a===7&&s===p.s)v+=s*24
   }
  }
  if(a===6)attacks(p,i,j=>{pressure[s===1?0:1]+=Math.min(2,threat[81-side+j])})
 }
 return p.s*(v+12*(pressure[1]-pressure[0]))+7
}
export function search(p,keys,options={}){
 const begin=performance.now(),ms=options.ms??1000,limit=options.nodes??Infinity
 const budget=options.maxDepth??14,abort=Symbol(),counts=new Map(),tt=new Map(),killers=[],history=new Int32Array(6561)
 const g=graph(p),K=key(p)
 for(const k of keys||[])counts.set(k,1+(counts.get(k)||0))
 if(!counts.has(K))counts.set(K,1)
 let nodes=0,hits=0,depth=0,best=-1,value=0,pv=[]
 const promote=(p,m)=>Math.abs(p.b[from(m)])===1&&rank(to(m))===(p.s===1?8:0)
 function order(p,m,preferred,h){
  if(m===preferred)return 2e6
  const a=Math.abs(p.b[from(m)]),cap=Math.abs(p.b[to(m)])
  if(promote(p,m))return 5e5
  if(cap)return 3e5+V[cap]*12-V[a]
  if(to(m)===p.r)return 12e4
  if(killers[h]===m)return 10e4
  return history[m]+(from(m)===p.r?15:0)+(jumps[p.r].includes(to(m))?18:0)
 }
 // A cached move is only an ordering hint. A score bound cannot be reused across different repetition ledgers.
 function solve(p,g,k,d,alpha,beta,h,qleft){
  if(nodes>=limit||(nodes%8===0&&performance.now()-begin>=ms))throw abort
  nodes++
  let check=inCheck(p,g),third=counts.get(k)>=3,quiet=d<=0&&!check,staticScore
  if(quiet)staticScore=evaluate(p,g)
  let current=quiet?staticScore:-Infinity,line=[],has=false,pref=tt.get(k)
  if(pref!==undefined)hits++
  let moves=candidates(p,g)
  if(h===0&&options.only!=null)moves=moves.filter(m=>m===options.only)
  if(h===0&&options.exclude!=null)moves=moves.filter(m=>m!==options.exclude)
  if(d>0||qleft>0)moves=moves.map(m=>[m,order(p,m,pref,h)]).sort((a,b)=>b[1]-a[1]).map(t=>t[0])
  for(const m of moves){
   const [child,cg]=after(p,m,g)
   if(inCheck(child,cg,p.s))continue
   if(!has){
    has=true
    if(third)return [0,[]]
    if(d<=0&&qleft===0)return [quiet?staticScore:evaluate(p,g),[]]
    if(quiet){if(current>=beta)return [current,[]];alpha=Math.max(alpha,current)}
   }
   let tactical=p.b[to(m)]||promote(p,m)||to(m)===p.r
   if(quiet&&!tactical&&(qleft<2||!inCheck(child,cg)))continue
   let ck=key(child),was=counts.get(ck)||0
   counts.set(ck,was+1)
   let res=solve(child,cg,ck,d-1,-beta,-alpha,h+1,qleft-(d<=0?1:0))
   if(was)counts.set(ck,was);else counts.delete(ck)
   let score=-res[0]
   if(score>current){current=score;line=[m,...res[1]]}
   alpha=Math.max(alpha,score)
   if(alpha>=beta){
    if(!tactical&&d>0){killers[h]=m;history[m]+=d*d}
    break
   }
  }
  if(!has)return [check?-MATE+h:0,[]]
  if(line.length&&tt.size<50000)tt.set(k,line[0])
  return [current,line]
 }
 for(let m of candidates(p,g)){
  let [a,b]=after(p,m,g);if(!inCheck(a,b,p.s)){best=m;break}
 }
 if(counts.get(K)>=3)best=-1
 for(let d=1;d<=budget;d++){
  try{
   const result=solve(p,g,K,d,-Infinity,Infinity,0,options.q??2)
   value=result[0];pv=result[1];depth=d;best=pv[0]??-1
   options.trace?.push({score:value,pv,depth})
   if(best<0||Math.abs(value)>99000)break
  }catch(e){if(e!==abort)throw e;break}
 }
 return {version:VERSION,move:best,pv,depth,score:value,hits,nodes,ms:Math.round(performance.now()-begin)}
}
