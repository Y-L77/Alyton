// Golden Knight 0.5. A missing rights field identifies a 0.4 game. Squares run from a1 = 0 to i9 = 80. A move is 81*from+to.
export const RULE='golden-0.5', LEGACY_RULE='golden-0.4', TYPES=['','Pawn','Knight','Bishop','Rook','Queen','King','General','Golden Knight']
export const from=m=>Math.floor(m/81), to=m=>m%81, file=i=>i%9, rank=i=>Math.floor(i/9)
export const coord=i=>'abcdefghi'[file(i)]+(rank(i)+1), cell=c=>'abcdefghi'.indexOf(c[0])+9*(+c[1]-1)
export const uci=m=>coord(from(m))+coord(to(m)), code=s=>cell(s)*81+cell(s.slice(2))
const inside=(x,y)=>x>=0&&x<9&&y>=0&&y<9
const squares=Array.from({length:81},(_,i)=>i)
const hops=test=>squares.map(i=>squares.filter(j=>test(Math.abs(file(i)-file(j)),rank(j)-rank(i))))
export const jumps=hops((x,y)=>x*Math.abs(y)===2)
const kings=hops((x,y)=>Math.max(x,Math.abs(y))===1), up=hops((x,y)=>x===1&&y===1),down=hops((x,y)=>x===1&&y===-1)
const rays=squares.map(i=>[[1,0],[0,1],[-1,0],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]].map(([x,y])=>{
 const line=[];for(let a=file(i)+x,b=rank(i)+y;inside(a,b);a+=x,b+=y)line.push(a+9*b);return line
}))
export function initial(rule=RULE){
 const b=new Int8Array(81),row=[4,2,3,5,6,7,2,3,4]
 b.set(row);b.fill(1,9,18);b.fill(-1,63,72);b.set(row.map(n=>-n),72)
 const p={b,r:40,f:new Uint8Array(81),s:1,ply:0}
 if(rule===RULE)p.rights=15
 else if(rule!==LEGACY_RULE)throw Error('Unknown game version')
 return p
}
export function diagram(text,s=1,rights=0){
 const p=initial();p.rights=rights; p.b.fill(0);p.s=s
 for(const w of text.split(' ')){
  let i=cell(w.slice(1)),k=w[0]
  if(k==='*')p.r=i
  else p.b[i]='.PNBRQKG'.indexOf(k.toUpperCase())*(k===k.toLowerCase()?-1:1)
  if(w[3]==='+')p.f[i]=1
 }
 return p
}
export function pack(p){return {b:[...p.b],r:p.r,f:[...p.f],s:p.s,ply:p.ply,...(p.rights==null?{}:{rights:p.rights})}}
export function unpack(p){return {...p,b:Int8Array.from(p.b),f:Uint8Array.from(p.f)}}
export function key(p){
 // Lossless single-ruleset key, independent of notation and move count.
 let str=String.fromCharCode(35+p.r,66+p.s)
 for(let i=0;i<81;i++)str+=String.fromCharCode(75+p.b[i]+(p.f[i]<<4))
 // Preserve old keys byte for byte. Even zero rights belongs to the new ruleset.
 return p.rights==null?str:str+String.fromCharCode(65+p.rights)
}
export function attacks(p,i,visit){
 let man=p.b[i],a=Math.abs(man)
 if(a===3||a===4||a===5){
  for(let d=a===3?4:0;d<(a===4?4:8);d++){
   const line=rays[i][d],limit=a===5?(d<4?3:2):8
   for(let n=0;n<line.length&&n<limit;n++){
    const j=line[n];if(j===p.r)break;visit(j);if(p.b[j])break
   }
  }
 }else if(a){
  const line=a===1?(man>0?up:down)[i]:a===6?kings[i]:jumps[i]
  for(const j of line)if(j!==p.r)visit(j)
 }
}
export function graph(p){
 const parent=Int8Array.from(squares),on=new Uint8Array(81),active=new Uint8Array(81),seed=new Uint8Array(81),edges=[]
 function root(x){while(parent[x]!==x){parent[x]=parent[parent[x]];x=parent[x]}return x}
 let b=p.b
 for(let i=0;i<81;i++)if(b[i])attacks(p,i,j=>{
  if(b[i]*b[j]>0){parent[root(i)]=root(j);edges.push([i,j])}
 })
 const roots=new Uint8Array(81)
 for(let i of jumps[p.r])if(b[i])seed[i]=1
 for(let i=0;i<81;i++)if(seed[i]||Math.abs(b[i])===6)roots[root(i)]=1
 for(let i=0;i<81;i++)if(b[i]){on[i]=roots[root(i)];active[i]=on[i]|p.f[i]}
 return {on,active,seed,edges}
}
export function danger(p,j,s,net=graph(p)){
 for(let i=0;i<81;i++)if(p.b[i]*s<0&&net.active[i]){
  let hit=false;attacks(p,i,k=>{if(k===j)hit=true});if(hit)return true
 }
 return false
}
export const inCheck=(p,net=graph(p),s=p.s)=>danger(p,p.b.indexOf(s*6),s,net)
// Bits correspond to the original rooks at a1, i1, a9, i9.
// A king move clears its whole pair. Leaving or losing a home rook clears its bit.
const homeBits=new Uint8Array(81)
homeBits[0]=1;homeBits[8]=2;homeBits[72]=4;homeBits[80]=8
export function castleMove(p,m){
 const i=from(m),d=(to(m)-i)/2
 return Math.abs(d)===1&&Math.abs(p.b[i])===6&&p.rights?
  {rookFrom:i+4*d,rookTo:i+d,notation:d>0?'O-O':'O-O-O'}:null
}
function addCastles(p,g,out){
 const i=p.s===1?4:76
 if(p.b[i]!==6*p.s||!(p.rights&(p.s===1?3:12)))return
 for(const d of [-1,1]){
  const rook=i+4*d
  if(!(p.rights&homeBits[rook])||p.b[rook]!==4*p.s)continue
  if([1,2,3].some(n=>p.b[i+d*n]||p.r===i+d*n))continue
  if(inCheck(p,g))return
  // Check the intermediate square with the rook unmoved. Discard that
  // hypothetical state. The real move updates fatigue once, from p.
  const [mid,h]=after(p,i*81+i+d,g)
  if(!inCheck(mid,h,p.s))out.push(i*81+i+2*d)
 }
}
export function candidates(p,g=graph(p)){
 const {s,b,r}=p,out=[]
 for(const j of jumps[r])if(!b[j])out.push(r*81+j)
 for(let i=0;i<81;i++)if(b[i]*s>0){
  let a=b[i]*s,base=i*81
  if(a===1){
   let j=i+9*s
   if(j>=0&&j<81&&!b[j]&&j!==r){
    out.push(base+j)
    if(rank(i)===(s===1?1:7)&&!b[j+9*s]&&j+9*s!==r)out.push(base+j+9*s)
   }
   j=i-9*s;if(j>=0&&j<81&&!b[j]&&j!==r)out.push(base+j)
  }
  attacks(p,i,j=>{if(b[j]===0?a!==1:g.active[i]&&b[j]*s<0&&Math.abs(b[j])!==6)out.push(base+j)})
  if(a===7&&danger(p,i,s,g))out.push(base+r)
 }
 if(p.rights)addCastles(p,g,out)
 return out
}
// Assumes pseudo-legal movement. 'after' also carries the child graph to avoid rebuilding it.
export function after(p,m,g=graph(p)){
 const i=from(m),j=to(m),jump=i===p.r, b=p.b.slice(), f=new Uint8Array(81)
 const q={b,f,s:-p.s,r:jump?j:j===p.r?i:p.r,ply:p.ply+1}
 if(!jump){b[j]=Math.abs(b[i])===1&&rank(j)===(p.s>0?8:0)?p.s*5:b[i];b[i]=0}
 const castle=castleMove(p,m)
 if(p.rights!=null){
  const kingBits=Math.abs(p.b[i])===6?(p.s===1?3:12):0
  q.rights=p.rights&~(homeBits[i]|homeBits[j]|kingBits)
 }
 if(castle){b[castle.rookTo]=b[castle.rookFrom];b[castle.rookFrom]=0}
 const h=graph(q)
 for(let k=0;k<81;k++)if(b[k]&&!h.on[k]){
  const old=!jump&&k===j?i:castle?.rookTo===k?castle.rookFrom:k
  if(g.on[old]||(p.s*b[k]<0&&p.f[old]))h.active[k]=f[k]=1
 }
 return [q,h]
}
export function legal(p,g=graph(p)){
 return candidates(p,g).filter(m=>{const [q,h]=after(p,m,g);return !inCheck(q,h,p.s)})
}
export const frequency=(keys,k)=>keys.reduce((a,x)=>a+(x===k),0)
export function ending(p,keys,g=graph(p),moves=legal(p,g)){
 if(!moves.length)return inCheck(p,g)?'checkmate':'stalemate'
 return frequency(keys,key(p))>=3?'threefold':''
}
export function step(p,m,keys,info){
 const g=graph(p)
 if(!Number.isInteger(m)||!candidates(p,g).includes(m))return null
 const [q,h]=after(p,m,g)
 if(inCheck(q,h,p.s))return null
 const i=from(m),j=to(m),jump=i===p.r,swap=j===p.r,cap=Math.abs(p.b[j]),kind=Math.abs(p.b[i])
 const castle=castleMove(p,m)
 let gain=0,loss=0,live=0,total=0,tired=0,cut=0
 for(let k=0;k<81;k++)if(q.b[k]){
  const old=!jump&&k===j?i:castle?.rookTo===k?castle.rookFrom:k
  if(q.b[k]*p.s>0){
   total++;live+=h.on[k];tired+=q.f[k]
   if(g.on[old]&&!h.on[k])loss++
   if(h.on[k]&&!g.on[old])gain++
  }else if(g.on[old]&&!h.on[k])cut++
 }
 const k=key(q),end=ending(q,[...keys,k],h),check=inCheck(q,h)
 const label=(castle?.notation??((jump?'✦':kind===1?'':' PNBRQKG'[kind])+coord(i)+(swap?'⇄':cap?'×':'–')+coord(j)+(!jump&&kind!==Math.abs(q.b[j])?'=Q':'')))+(end==='checkmate'?'#':check?'+':'')
 return {q,k,end,event:{m,label,...(castle?{castle}:{}),jump,swap,cap,gain,loss,cut,live,total,tired,check,...(info?{engine:info}:{})}}
}
export function replay(list,base=initial()){
 let p=base,keys=[key(p)],end='',events=[],positions=[p]
 for(let item of list){
  if(end)throw Error('Record continues after '+end)
  let m=typeof item==='string'?code(item):typeof item==='number'?item:item.m
  let r=step(p,m,keys,item.engine)
  if(!r)throw Error('Illegal action at ply '+(events.length+1))
  p=r.q;keys.push(r.k);positions.push(p);end=r.end;events.push(r.event)
 }
 return {p,keys,end,events,positions}
}
