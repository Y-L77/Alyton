function small(game){
const W=game==='C'||game==='R'?8:9,A=game==='A',R=game==='R',X=i=>i%9,Y=i=>i/9|0,
square=i=>i===81?'-':String.fromCharCode(97+X(i))+(Y(i)+1),
cell=s=>s[0]==='-'?81:s.charCodeAt(0)-97+9*(s[1]-1),
D=(a,b)=>Math.max(Math.abs(X(a)-X(b)),Math.abs(Y(a)-Y(b))),
sq=Array.from({length:81},(_,i)=>i).filter(i=>X(i)<W&&Y(i)<W),
K=[],N=[],L=[],steps=[[],[]],trap=[],ray=Array.from({length:82},()=>new Int8Array(82)),jump=Array.from({length:82},()=>new Int8Array(82))
for(let i of sq){
 K[i]=sq.filter(j=>D(i,j)===1)
 N[i]=sq.filter(j=>Math.abs((X(i)-X(j))*(Y(i)-Y(j)))===2)
 for(let j of N[i])jump[i][j]=1
 L[i]=sq.filter(j=>i!==j&&(X(i)===X(j)||Y(i)===Y(j)))
 for(let j of L[i])ray[i][j]=(j-i)/D(i,j)
 for(let t of [0,1])steps[t][i]=K[i].filter(j=>ray[i][j]&&(Y(j)-Y(i))*(1-2*t)>=0)
 trap[i]=[2,5].includes(X(i))&&[2,5].includes(Y(i))
}
N[81]=[]
function sees(a,b,h,k){let z=ray[a][b];if(!z)return false
 for(let j=a+z;j!==b;j+=z)if(j===h||j===k)return false
 return true}
function lit(w,b,r,g){return !A||jump[g][r]||D(w,r)===1||sees(r,w,b,g)}
function check(w,b,r,g,f){return sees(r,b,w,g)&&(f||lit(w,b,r,g))}
const id=(w,b,r,g,f,t)=>((((w*81+b)*82+r)*82+g)*2+f)*2+t
function unpack(i){let t=i%2,f=(i>>1)%2;i>>=2;let g=i%82;i=i/82|0;let r=i%82;i=i/82|0;return [i/81|0,i%81,r,g,f,t]}
function goal(w,b){return Y(w)===7||trap[b]?1:Y(b)===0||trap[w]?-1:0}
function kids(w,b,r,g,f,t){
 let out=[]
 if(R){
  let a=t?b:w,opp=t?w:b,seen=new Uint8Array(81),q=[a],h=0,dead=false;seen[a]=1
  for(let z=0;z<4;z++){let e=q.length;while(h<e)for(let j of steps[t][q[h++]]){
   if(j===opp||seen[j])continue;seen[j]=1
   if(trap[j]){if(dead)continue;dead=true}else q.push(j)
   out.push(id(t?w:j,t?j:b,81,81,0,1-t))
  }}return out
 }
 let old=lit(w,b,r,g)
 function put(x,y,a,h){
  let u=lit(x,y,a,h),ff=!u&&(old||(t&&f))?1:0
  if(!t||!((u||ff)&&sees(a,y,x,h)))out.push(id(x,y,a,h,ff,1-t))
 }
 if(t){
  for(let j of K[b])if(j!==g&&D(w,j)>1){if(j===r)out.push(-1);else put(w,j,r,g)}
 }else{
  for(let j of K[w])if(j!==g&&j!==r&&D(b,j)>1)put(j,b,r,g)
  for(let j of L[r])if(j!==w&&j!==g&&j!==b&&sees(r,j,w,b)&&sees(r,j,g,81))put(w,b,j,g)
 }
 for(let j of N[g])if(j!==w&&j!==b&&j!==r)put(w,b,r,j)
 return out
}
function note(s,v){if(v===-1)return 'take';let a=unpack(s),b=unpack(v)
 for(let j=0;j<4;j++)if(a[j]!==b[j])return square(a[j])+square(b[j])}
function desc(s){return unpack(s).slice(0,4).map(square).join('')}
function parse(s){let a=s.match(/-|../g).map(cell);return id(...a,0,0)}
function solve(){
 let win=new Map(),q=[],pools=Array.from({length:50},()=>[]),hist={},count=0
 function add(z,d){win.set(z,d);q.push(z);let [w,b,r,g,f,t]=unpack(z)
  if(!t&&!f){hist[d]=(hist[d]||0)+1;if([3,5,7,9].includes(d))pools[d].push(z)}}
 // Every possible mate has a rook on an unobstructed ray from the defender.
 for(let b of sq)for(let r of L[b])for(let w of sq)if(w!==r&&D(w,b)>1)
 for(let g of A?sq:[81])if(g!==w&&g!==b&&g!==r&&sees(r,b,w,g)){
  let f=+!lit(w,b,r,g);if(!kids(w,b,r,g,f,1).length)add(id(w,b,r,g,f,1),0)
 }
 for(let j=0;j<q.length;j++){
  let v=q[j],h=win.get(v),[w,b,r,g,f,t]=unpack(v)
  function test(x,y,a,u){
   if(x===a||y===a||x===u||y===u||a===u||D(x,y)<2)return
   let c=lit(x,y,a,u)
   for(let m=0;m<=(c?0:1);m++){
    let p=id(x,y,a,u,m,1-t)
    if(win.has(p)||(t&&check(x,y,a,u,m)))continue
    if(+(!lit(w,b,r,g)&&(c||(!t&&!!m)))!==f)continue
    // Inverse geometry, then verify every admitted edge in the forward generator.
    let k=kids(x,y,a,u,m,1-t)
    if(k.includes(v)&&(t||k.every(z=>win.has(z)&&win.get(z)<=h)))add(p,h+1)
   }
  }
  if(t){for(let i of K[w])test(i,b,r,g)
   for(let i of L[r])if(sees(i,r,w,b)&&sees(i,r,g,81))test(w,b,i,g)
  }else for(let i of K[b])test(w,i,r,g)
  for(let i of N[g])test(w,b,r,i)
 }
 for(let z of q){let a=unpack(z),k=kids(...a),val=k.length?1+(a[5]?Math.max:Math.min)(...k.map(c=>win.get(c)??999)):0
 if(val!==win.get(z))throw Error('distance')}
 return {hist,pools,win}
}
function three(p,left){
 let a=unpack(p),v=goal(a[0],a[1]);if(v)return v>0
 let k=kids(...a);if(!k.length)return !!a[5];if(!left)return false
 return a[5]?k.every(x=>three(x,left-1)):k.some(x=>three(x,left-1))
}
function races(){let pools=[[],[],[],[]]
 for(let w of sq)for(let b of sq)if(w!==b&&!goal(w,b)){
  let z=id(w,b,81,81,0,0);if(!three(z,1)&&three(z,3))pools[3].push(z)}
 return {pools,hist:{3:pools[3].length}}
}
return {id,unpack,kids,lit,check,note,desc,parse,solve,races,three,goal,W,A,R,X,Y,D}
}
function random(seed){return n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed*n/4294967296)}}
function dataset(game){
 let G=small(game),{hist,pools,win}=G.R?G.races():G.solve(),rand=random(G.R?77134:68231+game.charCodeAt(0)),records=[]
 for(let h of G.R?[3]:[3,5,7,9]){
  let pool=pools[h].sort((a,b)=>a-b)
  for(let j=0;j<48;j++){
   let s=pool[rand(pool.length)],k=G.kids(...G.unpack(s)),vals={},quiet=true
   for(let c of k){let v=G.R?(G.three(c,2)?3:0):win.has(c)?1+win.get(c):0
    vals[G.note(s,c)]=v;if(!G.R&&v===h&&G.check(...G.unpack(c)))quiet=false}
   if(!Object.values(vals).includes(h))throw Error('best')
   records.push([game,records.length,h,G.desc(s),G.R?-1:+quiet,vals])
  }
 }
 return {hist,records}
}

function solveR(){
 let G=small('R'),edges=new Map(),val=new Map(),hist={},max=0
 for(let i=0;i<81;i++)for(let j=0;j<81;j++)if(i!==j&&[i,j].every(a=>G.X(a)<8&&G.Y(a)<8)){
  for(let t of [0,1]){let s=G.id(i,j,81,81,0,t),res=G.goal(i,j)
   if(res)val.set(s,(t?-1:1)*res*100)
   else{let k=G.kids(...G.unpack(s));if(!k.length)val.set(s,-100);edges.set(s,k)}
  }}
 for(let h=1;h<=90;h++){
  let cur=[]
  for(let [s,k] of edges)if(!val.has(s)){
   let v=k.map(x=>val.get(x)||0)
   if(v.some(x=>x<0))cur.push([s,100-h])
   else if(v.every(x=>x>0))cur.push([s,h-100])
  }
  if(!cur.length)break
  max=h;for(let [s,v] of cur)val.set(s,v)
 }
 for(let [s,k] of edges){
  let v=val.get(s)||0;hist[v]=(hist[v]||0)+1
  if(!v||!k.length)continue
  let w=Math.max(...k.map(c=>-(val.get(c)||0)))
  if(v!==w-Math.sign(w))throw Error('bellman')
 }
 return {val,hist,max,edges}
}

function rrSet(roots){
let g=small('R'),{val,hist,edges}=solveR(),out=[]
for(let [s,k] of edges)if(val.get(s)===95&&!g.unpack(s)[5])out.push(['R',48+out.length,5,g.desc(s),-1,{}])
return {hist,records:[...roots,...out].map(([r,i,h,pos,q,vs])=>{
 let s=g.parse(pos),vals={}
 for(let k of edges.get(s)){let a=val.get(k),m=g.note(s,k);vals[m]=Math.sign(-a)*(101-Math.abs(a))
 if(h===3&&(vs[m]===3)!==(vals[m]===3))throw Error('goal diff')}
 return [r,i,h,pos,q,vals]})}
}

function arimaa(){
 let S=Array.from({length:64},(_,i)=>i),A=S.map(i=>S.filter(j=>Math.abs(i%8-j%8)+Math.abs((i>>3)-(j>>3))===1)),T=[18,21,42,45]
 const friend=(b,i)=>A[i].some(j=>b[j]*b[i]>0)
 function step(b,i,j){let u=b.slice();u[j]=b[i];u[i]=0;for(let k of T)if(u[k]&&!friend(u,k))u[k]=0;return u}
 function actions(b,s,twos=true){
  let out=[]
  for(let i of S)if(b[i]*s>0){
   let m=b[i]*s
   if(!friend(b,i)&&A[i].some(j=>-s*b[j]>m))continue
   for(let j of A[i])if(!b[j]&&(m!==1||j-i!==-8*s))out.push([step(b,i,j),1,i,j])
   if(!twos||m===1)continue
   for(let j of A[i])if(-s*b[j]>0&&-s*b[j]<m){
    for(let k of A[j])if(!b[k])out.push([step(step(b,j,k),i,j),2,j,k,i,j])
    for(let k of A[i])if(!b[k])out.push([step(step(b,i,k),j,i),2,i,k,j,i])
   }
  }return out
 }
 const key=b=>String.fromCharCode(...b.map(x=>x+71))
 function turns(b,s,prior=[]){
  let base=key(b),layers=Array.from({length:5},()=>new Map()),out=new Set(),paths=0,expanded=0,first=new Set(),single=0,partial=0
  layers[0].set(base,[b,1])
  for(let d=0;d<4;d++)for(let [p,c] of layers[d].values()){
   expanded++;for(let [q,l,i,j] of actions(p,s,d<=2)){
    if(d===0){first.add(i*64+j);if(l===1)single++}
    let u=key(q),dest=layers[d+l]
    if(d+l<4){if(dest.has(u))dest.get(u)[1]+=c;else dest.set(u,[q,c])}
    if(u===base||prior.filter(z=>z===u+(-s)).length>=2)continue
    out.add(u);paths+=c
   }
  }
  return {first:first.size,single,turns:out.size,paths,expanded}
 }
 function outcome(b,s){
  let w=b.slice(56).includes(1),k=b.slice(0,8).includes(-1)
  return w&&k?s:w?1:k?-1:!b.includes(-s)?s:!b.includes(s)?-s:0
 }
 function position(seed,plies){
  let rand=random(seed)
  for(let trial=0;trial<200;trial++){
   let b=new Array(64).fill(0)
   for(let s of [1,-1]){
    let v=[2,2,3,3,4,4,5,6]
    for(let i=0;i<8;i++){b[(s>0?0:56)+i]=s;b[(s>0?8:48)+i]=s*v.splice(rand(v.length),1)[0]}
   }
   let s=1,hist=[key(b)+s],ok=true
   for(let h=0;h<plies;h++){
    let p=b,d=0
    while(d<4){let m=actions(p,s,d<=2);if(!m.length)break;let [q,l]=m[rand(m.length)];p=q;d+=l}
    let u=key(p)+(-s)
    if(key(p)===key(b)||hist.filter(x=>x===u).length>=2||outcome(p,s)){ok=false;break}
    hist.push(u);s*=-1;b=p
   }
   if(ok)return {b,s,hist}
  }throw Error('generation')
 }
 return {actions,turns,position,step,outcome}
}
function arun(n){
 let a=arimaa(),out=[]
 for(let i=0;i<n;i++){
  let seed=23114+107*i,ply=i%2?12:6,{b,s,hist}=a.position(seed,ply),start=Date.now(),v=a.turns(b,s,hist)
  out.push([i,seed,ply,...Object.values(v),Date.now()-start,hist])
 }
 return out
}

function test(G,s,tier,limit){
const {unpack,kids,check,goal,lit,W,X,Y,D,R,note}=G,K=10000,path=[],start=Date.now()
let tt=new Map(),pref=new Map();let nodes=0,pick,cur,depth=0,kept=0,score=0,cuts=0
function val(w,b,r,g,f,t){
 if(!tier)return R?0:t?-500:500
 let u=R?(Y(w)+Y(b)-7)*65:500-32*Math.min(X(b),Y(b),W-X(b)-1,W-Y(b)-1)-10*D(w,b)+6*(D(w,r)===1)+8*!!check(w,b,r,g,f)-190*(D(b,r)===1&&D(w,r)!==1)
 if(tier===3&&G.A)u+=lit(w,b,r,g)?45:f?20:0
 return t?-u:u
}
function order(c){if(c===-1)return 10
 let [w,b,r,g,f,t]=unpack(c);return R?10*goal(w,b)*(2*t-1):check(w,b,r,g,f)?5:0}
function repeated(v,h){let z=0;for(let i=h-2;i>=0;i-=2)if(path[i]===v&&++z===2)return true;return false}
function solve(p,a,b,h,l){
 if(nodes===limit||(limit<0&&nodes%16===0&&Date.now()-start>=-limit))throw 0
 nodes++
 if(p===-1)return 0
 let u=unpack(p),t=u[5]
 if(R){let z=goal(u[0],u[1]);if(z)return (1-2*t)*z*(K-h)}
 else if(h>=4&&repeated(p,h))return 0
 path[h]=p
 let cache=tier===3&&!R&&l+h<=(G.A?3:7)&&h>0,idx=(p*16+l)*16+h,entry=cache&&tt.get(idx),lo=a
 if(entry&&(entry[1]===0||(entry[1]<0?entry[0]<=a:entry[0]>=b)))return entry[0]
 let m=kids(...u);if(R&&h>=3)m=m.filter(x=>!repeated(x,h+1))
 if(!m.length)return R||check(...u)?h-K:0
 if(!l)return val(...u)
 let v=-2*K
 let choice=h?pref.get(p):pick,top
 let rank=m.map(c=>c===choice?99999:tier!==3||c===-1||R?order(c)*1000:order(c)*1000-val(...unpack(c)))
 for(let i=0;i<m.length;i++){
  let j=i;for(let k=i+1;k<m.length;k++)if(rank[k]>rank[j])j=k
  let c=m[j];m[j]=m[i];rank[j]=rank[i]
  let z=-solve(c,-b,-a,h+1,l-1)
  if(z>v){v=z;top=c;if(!h)cur=c}
  if(v>a)a=v;if(a>=b){cuts++;break}
 }
 if(tier===3){if(cache)tt.set(idx,[v,v<=lo?-1:v>=b?1:0]);pref.set(p,top)}
 return v
}
pick=kids(...unpack(s))[0]
for(let l=1;l<=(tier===4?1:18);l++){
 try{score=solve(s,-2*K,2*K,0,l);kept=nodes;depth=l;pick=cur;if(Math.abs(score)>9000)break}
 catch(e){if(e!==0)throw e;break}
}
return [nodes,kept,Date.now()-start,depth,note(s,pick),score,cuts]
}
function run(rows,budgets,tiers){
 let G=small(rows[0][0]),results=[],rand=random(33001+rows[0][0].charCodeAt(0)),jobs=[]
 for(let row of rows)for(let tier of tiers)for(let budget of budgets)jobs.push([row,tier,budget])
 for(let i=jobs.length-1;i>0;i--){let j=rand(i+1);[jobs[i],jobs[j]]=[jobs[j],jobs[i]]}
 for(let [[game,id,h,pos,quiet,vals],tier,budget] of jobs){
  let r=test(G,G.parse(pos),tier,budget),v=vals[r[4]]
  if(v==null||r[5]>9000&&(v!==h||10000-r[5]!==h))throw Error('oracle mismatch '+[id,r])
  results.push([game,id,tier,budget,...r,v])
 }return results
}

function perft(R,p,d,g=R.graph(p)){
 if(!d)return 1
 let v=0
 for(let m of R.candidates(p,g)){let [q,h]=R.after(p,m,g);if(!R.inCheck(q,h,p.s))v+=perft(R,q,d-1,h)}
 return v
}

// Instrumented version of Y-L77/Alyton alpha/shared/rules.js at 9ea309ac685b6abcb9df6ba0be0821b0b873022b.
function rulesFactory(tag){
 const orth=tag==='C'||tag==='N',W=tag==='C'?8:9,gold=!orth&&!tag.includes('G'),always=orth||tag.includes('S'),mobile=gold&&!tag.includes('J'),seedGold=gold&&!tag.includes('E'),swap=gold&&!tag.includes('X'),fat=!always&&!tag.includes('F'),back=!orth&&!tag.includes('B')
// Golden Knight 0.5. A missing rights field identifies a 0.4 game. Squares run from a1 = 0 to i9 = 80. A move is 81*from+to.
const RULE='golden-0.5', LEGACY_RULE='golden-0.4', TYPES=['','Pawn','Knight','Bishop','Rook','Queen','King','General','Golden Knight']
const from=m=>Math.floor(m/81)%81, to=m=>m%81, file=i=>i%9, rank=i=>Math.floor(i/9)
const coord=i=>'abcdefghi'[file(i)]+(rank(i)+1), cell=c=>'abcdefghi'.indexOf(c[0])+9*(+c[1]-1)
const uci=m=>coord(from(m))+coord(to(m))+(m>=6561?".PNBRQ"[m/6561|0]:""), code=s=>cell(s)*81+cell(s.slice(2))
const inside=(x,y)=>x>=0&&x<W&&y>=0&&y<W
const squares=Array.from({length:81},(_,i)=>i)
const hops=test=>squares.map(i=>squares.filter(j=>file(j)<W&&rank(j)<W&&test(Math.abs(file(i)-file(j)),rank(j)-rank(i))))
const jumps=hops((x,y)=>x*Math.abs(y)===2)
const kings=hops((x,y)=>Math.max(x,Math.abs(y))===1), up=hops((x,y)=>x===1&&y===1),down=hops((x,y)=>x===1&&y===-1)
const rays=squares.map(i=>[[1,0],[0,1],[-1,0],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]].map(([x,y])=>{
 const line=[];for(let a=file(i)+x,b=rank(i)+y;inside(a,b);a+=x,b+=y)line.push(a+9*b);return line
}))
function initial(rule=RULE){
 const b=new Int8Array(81),row=[4,2,3,5,6,7,2,3,4]
 let arr=orth?[4,2,3,5,6,3,2,4]:row
 b.set(arr);b.fill(1,9,9+arr.length);b.fill(-1,(W-2)*9,(W-2)*9+arr.length);b.set(arr.map(n=>-n),(W-1)*9)
 const p={b,r:gold?40:81,ep:-1,f:new Uint8Array(81),s:1,ply:0}
 if(rule===RULE)p.rights=15
 else if(rule!==LEGACY_RULE)throw Error('Unknown game version')
 return p
}
function diagram(text,s=1,rights=0){
 const p=initial();p.rights=rights; p.b.fill(0);p.s=s
 for(const w of text.split(' ')){
  let i=cell(w.slice(1)),k=w[0]
  if(k==='*')p.r=i
  else p.b[i]='.PNBRQKG'.indexOf(k.toUpperCase())*(k===k.toLowerCase()?-1:1)
  if(w[3]==='+')p.f[i]=1
 }
 return p
}
function pack(p){return {b:[...p.b],r:p.r,f:[...p.f],s:p.s,ply:p.ply,...(p.rights==null?{}:{rights:p.rights})}}
function unpack(p){return {...p,b:Int8Array.from(p.b),f:Uint8Array.from(p.f)}}
function key(p){
 // Lossless single-ruleset key, independent of notation and move count.
 let str=String.fromCharCode(35+p.r,66+p.s)
 for(let i=0;i<81;i++)str+=String.fromCharCode(75+p.b[i]+(p.f[i]<<4))
 // Preserve old keys byte for byte. Even zero rights belongs to the new ruleset.
 return p.rights==null?str:str+String.fromCharCode(65+p.rights)+(orth?p.ep:"")
}
function attacks(p,i,visit){
 let man=p.b[i],a=Math.abs(man)
 if(a===3||a===4||a===5){
  for(let d=a===3?4:0;d<(a===4?4:8);d++){
   const line=rays[i][d],limit=a===5&&!orth?(d<4?3:2):8
   for(let n=0;n<line.length&&n<limit;n++){
    const j=line[n];if(j===p.r)break;visit(j);if(p.b[j])break
   }
  }
 }else if(a){
  const line=a===1?(man>0?up:down)[i]:a===6?kings[i]:jumps[i]
  for(const j of line)if(j!==p.r)visit(j)
 }
}
function graph(p){
 const parent=Int8Array.from(squares),on=new Uint8Array(81),active=new Uint8Array(81),seed=new Uint8Array(81),edges=[]
 function root(x){while(parent[x]!==x){parent[x]=parent[parent[x]];x=parent[x]}return x}
 let b=p.b
 for(let i=0;i<81;i++)if(b[i])attacks(p,i,j=>{
  if(b[i]*b[j]>0){parent[root(i)]=root(j);edges.push([i,j])}
 })
 const roots=new Uint8Array(81)
 if(seedGold)for(let i of jumps[p.r])if(b[i])seed[i]=1
 for(let i=0;i<81;i++)if(seed[i]||Math.abs(b[i])===6)roots[root(i)]=1
 for(let i=0;i<81;i++)if(b[i]){on[i]=always?1:roots[root(i)];active[i]=on[i]|p.f[i]}
 return {on,active,seed,edges}
}
function danger(p,j,s,net=graph(p)){
 for(let i=0;i<81;i++)if(p.b[i]*s<0&&net.active[i]){
  let hit=false;attacks(p,i,k=>{if(k===j)hit=true});if(hit)return true
 }
 return false
}
const inCheck=(p,net=graph(p),s=p.s)=>danger(p,p.b.indexOf(s*6),s,net)
// Bits correspond to the original rooks at a1, i1, a9, i9.
// A king move clears its whole pair. Leaving or losing a home rook clears its bit.
const homeBits=new Uint8Array(81)
homeBits[0]=1;homeBits[orth?7:8]=2;homeBits[9*(W-1)]=4;homeBits[9*(W-1)+(orth?7:8)]=8
function castleMove(p,m){
 const i=from(m),d=(to(m)-i)/2
 return Math.abs(d)===1&&Math.abs(p.b[i])===6&&p.rights?
  {rookFrom:i+(orth&&d>0?3:4)*d,rookTo:i+d,notation:d>0?'O-O':'O-O-O'}:null
}
function addCastles(p,g,out){
 const i=p.s===1?4:9*(W-1)+4
 if(p.b[i]!==6*p.s||!(p.rights&(p.s===1?3:12)))return
 for(const d of [-1,1]){
  const rook=i+(orth&&d>0?3:4)*d
  if(!(p.rights&homeBits[rook])||p.b[rook]!==4*p.s)continue
  if((orth&&d>0?[1,2]:[1,2,3]).some(n=>p.b[i+d*n]||p.r===i+d*n))continue
  if(inCheck(p,g))return
  // Check the intermediate square with the rook unmoved. Discard that
  // hypothetical state. The real move updates fatigue once, from p.
  const [mid,h]=after(p,i*81+i+d,g)
  if(!inCheck(mid,h,p.s))out.push(i*81+i+2*d)
 }
}
function candidates(p,g=graph(p)){
 const {s,b,r}=p,out=[]
 if(mobile)for(const j of jumps[r])if(!b[j])out.push(r*81+j)
 for(let i=0;i<81;i++)if(b[i]*s>0){
  let a=b[i]*s,base=i*81
  if(a===1){
   let j=i+9*s
   if(j>=0&&j<9*W&&!b[j]&&j!==r){
    out.push(base+j)
    if(rank(i)===(s===1?1:W-2)&&!b[j+9*s]&&j+9*s!==r)out.push(base+j+9*s)
   }
   j=i-9*s;if(back&&j>=0&&j<81&&!b[j]&&j!==r)out.push(base+j)
  }
  attacks(p,i,j=>{if(b[j]===0?a!==1||j===p.ep:g.active[i]&&b[j]*s<0&&Math.abs(b[j])!==6)out.push(base+j)})
  if(swap&&a===7&&danger(p,i,s,g))out.push(base+r)
 }
 if(p.rights)addCastles(p,g,out)
 if(orth)return out.flatMap(m=>Math.abs(b[from(m)])===1&&rank(to(m))===(s>0?W-1:0)?[2,3,4,5].map(a=>a*6561+m):[m])
 return out
}
// Assumes pseudo-legal movement. 'after' also carries the child graph to avoid rebuilding it.
function after(p,m,g=graph(p)){
 const i=from(m),j=to(m),jump=i===p.r, b=p.b.slice(), f=new Uint8Array(81)
 const q={b,f,ep:-1,s:-p.s,r:jump?j:j===p.r?i:p.r,ply:p.ply+1}
 if(orth&&Math.abs(b[i])===1){if(j===p.ep)b[j-9*p.s]=0;if(Math.abs(i-j)===18)q.ep=i+9*p.s}
 if(!jump){b[j]=Math.abs(b[i])===1&&rank(j)===(p.s>0?W-1:0)?p.s*(orth?Math.floor(m/6561):5):b[i];b[i]=0}
 const castle=castleMove(p,m)
 if(p.rights!=null){
  const kingBits=Math.abs(p.b[i])===6?(p.s===1?3:12):0
  q.rights=p.rights&~(homeBits[i]|homeBits[j]|kingBits)
 }
 if(castle){b[castle.rookTo]=b[castle.rookFrom];b[castle.rookFrom]=0}
 const h=graph(q)
 for(let k=0;k<81;k++)if(b[k]&&!h.on[k]){
  const old=!jump&&k===j?i:castle?.rookTo===k?castle.rookFrom:k
  if(fat&&(g.on[old]||(p.s*b[k]<0&&p.f[old])))h.active[k]=f[k]=1
 }
 return [q,h]
}
function legal(p,g=graph(p)){
 return candidates(p,g).filter(m=>{const [q,h]=after(p,m,g);return !inCheck(q,h,p.s)})
}

return {attacks,candidates,file,rank,graph,initial,from,to,uci,code,diagram,legal,after,cell,inCheck,coord,key,jumps}
}

function study(tag,n,baseline){
 const R=rulesFactory(tag),{graph,initial,after,candidates,key,inCheck,uci,to,from,rank,file}=R
 const V=[0,100,320,340,500,['C','N'].includes(tag)?900:740,0,440]
 function ev(p,g){
  let v=0
  for(let i=0;i<81;i++)if(p.b[i]){
   let a=Math.abs(p.b[i]),s=Math.sign(p.b[i]),score=V[a]
   if(a===1)score+=8*(s>0?rank(i):(tag==='C'?7:8)-rank(i))
   if([2,3,7].includes(a))score+=5*(8-Math.abs(4-file(i))-Math.abs(4-rank(i)))
   if(!g.on[i])score-=Math.round(V[a]*(g.active[i]?.15:.35))+10
   v+=s*score
  }return p.s*v
 }
 function search(p,g,depth,cap){
  let nodes=0,pick=-1,cuts=0,begin=Date.now(),score=null
  function ab(p,g,d,a,b,h){
   if(nodes>=cap)throw 0
   nodes++
   let best=-1e7,moves=candidates(p,g)
   if(d){let f=m=>V[Math.abs(p.b[to(m)])]*12-V[Math.abs(p.b[from(m)])]*(p.b[to(m)]?1:0)
    moves.sort((i,j)=>f(j)-f(i))}
   for(let m of moves){let [q,u]=after(p,m,g);if(inCheck(q,u,p.s))continue
    if(!d)return ev(p,g)
    let val=-ab(q,u,d-1,-b,-a,h+1)
    if(val>best){if(!h)pick=m;best=val}
    if(val>a)a=val
    if(a>=b){cuts++;break}
   }
   return best===-1e7?(inCheck(p,g)?-100000+h:0):best
  }
  try{score=ab(p,g,depth,-1e7,1e7,0)}catch(e){if(e!==0)throw e}
  return [score===null?'':uci(pick),score,nodes,cuts,Date.now()-begin]
 }
 function sample(seed,ply){
  let rand=random(seed)
  for(let a=0;a<50;a++){
   let p=initial(),path=[],seen=new Set([key(p)])
   for(let i=0;i<ply;i++){
    let g=graph(p),list=[]
    for(let m of candidates(p,g)){let [q,h]=after(p,m,g);if(!inCheck(q,h,p.s)&&!seen.has(key(q)))list.push([m,q])}
    if(!list.length)break
    let [m,q]=list[rand(list.length)];p=q;seen.add(key(q));path.push(uci(m))
   }
   if(path.length===ply&&R.legal(p).length)return {p,path}
  }throw Error('sample')
 }
 let out=[]
 for(let i=0;i<n;i++){
  let {p,path}=baseline?baseline[i]:sample(23114+i*377+tag.charCodeAt(0)*3001,6+6*(i%4))
  if(baseline){
   p={...p,b:Int8Array.from(p.b),f:Uint8Array.from(p.f)}
   if(tag.includes('G'))p.r=81
   if(tag.includes('F')||tag.includes('S'))p.f.fill(0)
   let g=graph(p);for(let j=0;j<81;j++)if(g.on[j])p.f[j]=0
  }
  let g=graph(p)
  if(inCheck(p,g,-p.s)){out.push({i,tag,excluded:'inactive king checked'});continue}
  let moves=[],tactical=!!inCheck(p,g),swaps=0,back=0,gold=0,changed=0,captures=0
  for(let m of candidates(p,g)){
   let [q,h]=after(p,m,g);if(inCheck(q,h,p.s))continue
   moves.push(uci(m))
   let x=from(m),y=to(m),pawn=Math.abs(p.b[x])===1
   if(p.b[y]||pawn&&y===p.ep)captures++
   if(captures||inCheck(q,h)||pawn&&Math.abs(q.b[y])!==1)tactical=true
   if(y===p.r)swaps++;if(x===p.r)gold++
   if(pawn&&(y-x)*p.s<0)back++
   if(g.on.some((z,j)=>p.b[j]&&j!==x&&j!==y&&z!==h.on[j]))changed++
  }
  if(!moves.length){out.push({i,tag,excluded:'terminal'});continue}
  let two=perft(R,p,2,g)
  let searches=(baseline?[1,2]:[1,2,3]).map(d=>search(p,g,d,10000))
  out.push({i,tag,path,moves,tactical,swaps,back,gold,captures,changed,two,searches,...(!baseline?{p:{...p,b:[...p.b],f:[...p.f]}}:{})})
 }
 return out
}

function aster(R){
const performance={now:()=>Date.now()}
const {attacks,graph,candidates,from,to,inCheck,after,key,jumps,file,rank}=R
const VERSION='Aster 1.0'
const V=[0,100,324,345,496,706,0,425]
const MATE=100000
function evaluate(p,g=graph(p)){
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
function search(p,keys,options={}){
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
   if(best<0||Math.abs(value)>99000)break
  }catch(e){if(e!==abort)throw e;break}
 }
 return {version:VERSION,move:best,pv,depth,score:value,hits,nodes,ms:Math.round(performance.now()-begin)}
}

return search}
function asterTest(rows,budgets){
 let R=rulesFactory('A'),run=aster(R),out=[]
 for(let [g,id,h,pos,q,vals] of rows){
  let [w,b,r,n]=pos.match(/../g),p=R.diagram('K'+w+' k'+b+' R'+r+' *'+n)
  if(R.legal(p).map(R.uci).sort().join()!=Object.keys(vals).sort().join())throw Error('legal')
  for(let budget of budgets){
   let a=run(p,[],budget<0?{ms:-budget}:{nodes:budget,ms:Infinity}),m=R.uci(a.move)
   if(!(m in vals))throw Error('choice')
   out.push([g,id,2,budget,a.nodes,0,a.ms,a.depth,m,a.score,0,vals[m]])
  }
 }return out
}

function witness(R){
 let p=R.diagram('Kb2 Rb4 Rd2 Pd6 Pe7 Pf6 Pg5 Pf4 nf5 ki9 *a9',-1),k=R.cell('d6')
 let x=R.step(p,R.code('f5d4'),[R.key(p)])
 if(!x)throw Error('illegal')
 let reply=R.legal(x.q).map(m=>[R.uci(m),...R.after(x.q,m)]).filter(([m,q,h])=>h.on[k]&&q.b[k]===1).map(z=>z[0])
 let cuts=[]
 for(let i=0;i<81;i++)if(!p.b[i]&&p.r!==i){
  let q={...p,b:p.b.slice()};q.b[i]=-2
  if(!R.graph(q).on[k])cuts.push(R.coord(i))
 }
 return {cut:x.event.cut,before:R.graph(p).on[k],after:R.graph(x.q).on[k],reserve:x.q.f[k],reply,cuts}
}

function audit(R,rows,play,ar){
 let sum=0,diff=0,games=0
 for(let x of play){
  let p=R.replay(x.path).p,g=R.graph(p)
  if(R.legal(p).map(R.uci).sort().join()!=x.moves.slice().sort().join())throw Error('moves')
  let y=R.legal(p).reduce((a,m)=>a+R.legal(R.after(p,m)[0]).length,0)
  if(y!==x.two)throw Error('perft')
  sum+=y
 }
 let G=small('A')
 for(let [g,i,h,pos,quiet,values] of rows){
  let [w,b,r,n]=pos.match(/../g),p=R.diagram('K'+w+' k'+b+' R'+r+' *'+n),s=G.parse(pos)
  let legal=R.legal(p).map(R.uci).sort()
  if(legal.join()!=Object.keys(values).sort().join())throw Error('legal')
  for(let x of G.kids(...G.unpack(s))){
   let a=G.unpack(x),[q,u]=R.after(p,R.code(G.note(s,x)))
   if(q.b.indexOf(6)!==a[0]||q.b.indexOf(-6)!==a[1]||q.b.indexOf(4)!==a[2]||q.r!==a[3]||q.f[a[2]]!==a[4]||+R.inCheck(q,u)!==+G.check(...a))throw Error('child')
   diff++
  }
 }
 let twin=['b3b4 b1a3 b4b3 a3b1','b3c2 b1a3 c2b3 a3b1'].map(l=>{
  let {p,keys}=R.replay(l.split(' '),R.diagram('Kb3 Ra5 Re2 ka1 pa2 *b1'))
  return R.legal(p).filter(m=>R.step(p,m,keys).end==='checkmate').map(R.uci)
 })
 let full=arimaa(),M=small('R')
 for(let [g,i,h,pos,q,vals] of ar){
  let w=M.unpack(M.parse(pos)),b=new Array(64).fill(0);b[w[0]-M.Y(w[0])]=1;b[w[1]-M.Y(w[1])]=-1
  if(full.turns(b,1).turns!==Object.keys(vals).length)throw Error('rabbit')
  games++
 }
 return {sum,diff,twin,games,cut:witness(R)}
}

function exactVariant(source,fat,seed,move){
 const variants=source.replace("||jump[g][r]","||("+seed+"&&jump[g][r])").replaceAll("for(let j of N[g])","if("+move+")for(let j of N[g])").replace("ff=!u","ff="+fat+"&&!u").replace("if(+(!lit(w,b,r,g)", "if(+("+fat+"&&!lit(w,b,r,g)").replace("m<=(c?0:1)","m<=((c||!"+fat+")?0:1)").replace("if(!kids(w,b,r,g,f,1).length)","if(("+fat+"||!f)&&!kids(w,b,r,g,f,1).length)")
 const G=eval(variants+"\nsmall('A')"),full=eval(source+"\nsmall('A')"),{win,hist}=G.solve()
 let common={},ids=[]
 for(let [i,h] of win){let x=G.unpack(i);if(!x[4]&&!x[5]&&!full.check(...x)){common[h]=(common[h]||0)+1;ids.push(i)}}
 return {fat,seed,move,hist,common}
}

const sum=x=>x.reduce((s,a)=>s+a,0),avg=(x,f=a=>a)=>x.length?sum(x.map(f))/x.length:NaN,median=a=>{let s=a.slice().sort((a,b)=>a-b);return (s[s.length>>1]+s[(s.length-1)>>1])/2}
const groups=['C','N','A','R']
function analyze(roots,runs){
 let by={},all=runs.map(([g,i,t,b,n,k,m,d,a,v,c,z])=>{
 let [,,h,pos,q,vals]=roots[g][i],scores=Object.values(vals),w=scores.filter(x=>x>0).length,o=scores.filter(x=>x===h).length
 return {g,i,t,b,n,k,m,d,a,v,c,z,h,q,w,o,num:scores.length,win:+(z>0),opt:+(z===h),ex:z?z-h:null,first:pos,proof:+(v>9000)}
 })
 function data(g,b=16000,t=1){return all.filter(x=>x.g===g&&x.t===t&&x.b===b)}
 function info(xs){
 let r=xs.filter(x=>x.win)
 return [xs.length,sum(xs.map(x=>x.win)),sum(xs.map(x=>x.opt)),avg(xs,x=>x.d),avg(xs,x=>x.m),avg(xs,x=>x.n),avg(r,x=>x.ex),avg(xs,x=>x.w/x.num),avg(xs,x=>x.o/x.num),sum(xs.map(x=>x.proof)),sum(xs.map(x=>x.n))*1000/sum(xs.map(x=>x.m)),xs.filter(x=>!x.d).length].map(v=>+v.toFixed(4))
 }
 return {data,info,all}
}

function summary(play){
 let ret={}
 for(let [tag,xs] of Object.entries(play)){
  let x=xs.filter(z=>!z.excluded),y=x.filter(z=>z.searches[2]?.[0]),A=play.A
  let ag=(k)=>avg(x,z=>k(z)-k(A[z.i]))
  ret[tag]=[x.length,avg(x,z=>z.moves.length),avg(x,z=>z.two),avg(x,z=>z.searches[1][2]),avg(x,z=>z.searches[1][0]===z.searches[0][0]?1:0),
  y.length,avg(y,z=>+(z.searches[2][0]===z.searches[0][0])),avg(y,z=>+(z.searches[2][0]===z.searches[1][0])),
   ag(z=>z.moves.length),ag(z=>z.two),ag(z=>z.searches[1][2]),avg(x,z=>+(z.searches[1][0]!==A[z.i].searches[1][0])),sum(y.map(z=>z.searches[2][2]))*1000/sum(y.map(z=>z.searches[2][4])),avg(y,z=>ebf(z.searches[2][2],3))].map(k=>isNaN(k)?'-':+k.toFixed(3))
 }return ret
}
function ebf(nodes,d){
 let a=0,b=nodes
 for(let j=0;j<40;j++){let m=(a+b)/2,x=1;for(let k=0;k<d;k++)x=x*m+1;if(x<nodes)a=m;else b=m}
 return a
}

function interval(xs,ys=[],attr='win',B=5000,strat=true){
 let rand=random(90541),vals=[]
 function split(v){return [...new Set(v.map(x=>strat?x.h:0))].map(h=>v.filter(x=>!strat||x.h===h).map(x=>x[attr]))}
 function draw(groups){if(!groups.length)return 0;let v=0
 for(let g of groups){let y=0;for(let i=0;i<g.length;i++)y+=g[rand(g.length)];v+=y/g.length}
 return v/groups.length}
 let x=split(xs),y=split(ys)
 for(let b=0;b<B;b++)vals.push(draw(x)-draw(y))
 vals.sort((a,b)=>a-b);return [vals[Math.floor(.025*B)],vals[Math.floor(.975*B)]]
}
function paired(a,b,key){return a.map((z,i)=>({d:key(z)-key(b[i])}))}
function wilson(v,n){let z=1.96,p=v/n,w=z*z/n,r=z*Math.sqrt(p*(1-p)/n+w/(4*n));return [(p+w/2-r)/(1+w),(p+w/2+r)/(1+w)]}
function contrast(data,b=16000){
 let x=data("A",b),y=data("C",b)
 let out=[]
 for(let k of ['win','opt']){
  let calc=(u,v)=>[avg(u,z=>z[k]),avg(v,z=>z[k]),...interval(u,v,k)]
  out.push(calc(x,y))
  if(k==='opt'){
   let us=[],vs=[]
   for(let h of [3,5,7,9]){
    let top=a=>a.filter(z=>z.h===h&&z.o===1)
    us.push(...top(x));vs.push(...top(y))
   }
   out.push([us.length,vs.length,...[us,vs].map(a=>avg([3,5,7,9],h=>avg(a.filter(z=>z.h===h),z=>z[k]))),...interval(us,vs,k)])
  }
 }
 return out
}

function match(data,b,game='C'){
 let a=data('A',b).filter(x=>x.o===1),y=data(game,b).filter(x=>x.o===1)
 let rows=[]
 for(let x of a){let j=y.findIndex(z=>z.h===x.h&&z.num===x.num&&z.q===x.q)
  if(j!==-1){let z=y.splice(j,1)[0];rows.push([x.i,z.i,x.opt,z.opt])}}
 return {n:rows.length,x:sum(rows.map(x=>x[2])),y:sum(rows.map(x=>x[3])),pairs:rows}
}

// Run in Node 20+ with no packages. The embedded port is for measurement only.
const official=(()=>{// Golden Knight 0.5. A missing rights field identifies a 0.4 game. Squares run from a1 = 0 to i9 = 80. A move is 81*from+to.
const RULE='golden-0.5', LEGACY_RULE='golden-0.4', TYPES=['','Pawn','Knight','Bishop','Rook','Queen','King','General','Golden Knight']
const from=m=>Math.floor(m/81), to=m=>m%81, file=i=>i%9, rank=i=>Math.floor(i/9)
const coord=i=>'abcdefghi'[file(i)]+(rank(i)+1), cell=c=>'abcdefghi'.indexOf(c[0])+9*(+c[1]-1)
const uci=m=>coord(from(m))+coord(to(m)), code=s=>cell(s)*81+cell(s.slice(2))
const inside=(x,y)=>x>=0&&x<9&&y>=0&&y<9
const squares=Array.from({length:81},(_,i)=>i)
const hops=test=>squares.map(i=>squares.filter(j=>test(Math.abs(file(i)-file(j)),rank(j)-rank(i))))
const jumps=hops((x,y)=>x*Math.abs(y)===2)
const kings=hops((x,y)=>Math.max(x,Math.abs(y))===1), up=hops((x,y)=>x===1&&y===1),down=hops((x,y)=>x===1&&y===-1)
const rays=squares.map(i=>[[1,0],[0,1],[-1,0],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]].map(([x,y])=>{
 const line=[];for(let a=file(i)+x,b=rank(i)+y;inside(a,b);a+=x,b+=y)line.push(a+9*b);return line
}))
function initial(rule=RULE){
 const b=new Int8Array(81),row=[4,2,3,5,6,7,2,3,4]
 b.set(row);b.fill(1,9,18);b.fill(-1,63,72);b.set(row.map(n=>-n),72)
 const p={b,r:40,f:new Uint8Array(81),s:1,ply:0}
 if(rule===RULE)p.rights=15
 else if(rule!==LEGACY_RULE)throw Error('Unknown game version')
 return p
}
function diagram(text,s=1,rights=0){
 const p=initial();p.rights=rights; p.b.fill(0);p.s=s
 for(const w of text.split(' ')){
  let i=cell(w.slice(1)),k=w[0]
  if(k==='*')p.r=i
  else p.b[i]='.PNBRQKG'.indexOf(k.toUpperCase())*(k===k.toLowerCase()?-1:1)
  if(w[3]==='+')p.f[i]=1
 }
 return p
}
function pack(p){return {b:[...p.b],r:p.r,f:[...p.f],s:p.s,ply:p.ply,...(p.rights==null?{}:{rights:p.rights})}}
function unpack(p){return {...p,b:Int8Array.from(p.b),f:Uint8Array.from(p.f)}}
function key(p){
 // Lossless single-ruleset key, independent of notation and move count.
 let str=String.fromCharCode(35+p.r,66+p.s)
 for(let i=0;i<81;i++)str+=String.fromCharCode(75+p.b[i]+(p.f[i]<<4))
 // Preserve old keys byte for byte. Even zero rights belongs to the new ruleset.
 return p.rights==null?str:str+String.fromCharCode(65+p.rights)
}
function attacks(p,i,visit){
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
function graph(p){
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
function danger(p,j,s,net=graph(p)){
 for(let i=0;i<81;i++)if(p.b[i]*s<0&&net.active[i]){
  let hit=false;attacks(p,i,k=>{if(k===j)hit=true});if(hit)return true
 }
 return false
}
const inCheck=(p,net=graph(p),s=p.s)=>danger(p,p.b.indexOf(s*6),s,net)
// Bits correspond to the original rooks at a1, i1, a9, i9.
// A king move clears its whole pair. Leaving or losing a home rook clears its bit.
const homeBits=new Uint8Array(81)
homeBits[0]=1;homeBits[8]=2;homeBits[72]=4;homeBits[80]=8
function castleMove(p,m){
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
function candidates(p,g=graph(p)){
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
function after(p,m,g=graph(p)){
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
function legal(p,g=graph(p)){
 return candidates(p,g).filter(m=>{const [q,h]=after(p,m,g);return !inCheck(q,h,p.s)})
}
const frequency=(keys,k)=>keys.reduce((a,x)=>a+(x===k),0)
function ending(p,keys,g=graph(p),moves=legal(p,g)){
 if(!moves.length)return inCheck(p,g)?'checkmate':'stalemate'
 return frequency(keys,key(p))>=3?'threefold':''
}
function step(p,m,keys,info){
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
function replay(list,base=initial()){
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
;return {graph,initial,from,to,uci,code,diagram,legal,replay,step,after,ending,cell,inCheck,coord,key,jumps}})()
const fs=require("node:fs"),assert=require("node:assert/strict")
function generate(){
 const roots={},hist={},play={},runs=[]
 for(let g of groups){
  let r=dataset(g);roots[g]=r.records;hist[g]=r.hist
  runs.push(...run(r.records,[250,2000,16000],[1]),...run(r.records,[64000],[1]),...run(r.records,[250,2000],[0]))
  runs.push(...run(r.records,[16000],[4]),...run(r.records,[16000,-12],[3]))
 }
 for(let i=0;i<192;i++)for(let k=0;k<4;k++){
  let g=groups[(k+i)%4];if(i<roots[g].length)runs.push(...run([roots[g][i]],[-2,-12,-50],[1]))
 }
 runs.push(...run(roots.A.filter(x=>x[2]>=7),[256000],[1]),...run(roots.A,[64000],[3]))
 let races2=rrSet(roots.R),extra=races2.records.slice(48)
 for(let [bs,ts] of [[[250,2000,16000,64000,-2,-12,-50],[1]],[[16000],[4]],[[16000,-12],[3]],[[250,2000],[0]]])runs.push(...run(extra,bs,ts))
 roots.R=races2.records;hist.races=races2.hist
 for(let row of runs)if(row[0]==='R')row[11]=roots.R[row[1]][5][row[8]]
 runs.push(...asterTest(roots.A,[2000]),...asterTest(roots.A.filter(x=>x[1]%4===0),[16000]))
 for(let tag of ['C','N','A','F','E','EF','S','G','J','X','B','JB'])play[tag]=study(tag,32,['C','N','A'].includes(tag)?undefined:play.A)
 let ar=arun(16),variants=[[false,false,true],[false,true,true],[true,false,true]].map(f=>exactVariant(small.toString(),...f))
 let checks=audit(official,roots.A,play.A,roots.R.slice(0,48))
 return {roots,hist,runs,play,ar,variants,checks}
}
function table(raw){
 let {roots,runs,play}=raw,{data,info,all}=analyze(roots,runs)
 let r={}
 for(let g of groups)for(let [tier,bs] of [[0,[250,2000]],[1,[250,2000,16000,64000,-2,-12,-50]],[2,[2000,16000]],[3,[16000,-12,64000]],[4,[16000]]]){
  for(let b of bs){let xs=data(g,b,tier);if(!xs.length)continue
   if(g==='R'){for(let h of [3,5])r[[g,h,tier,b]]=info(xs.filter(x=>x.h===h))}
   else r[[g,tier,b]]=info(xs)
  }
 }
 for(let g of groups.slice(0,3)){
 let R=rulesFactory(g)
 assert.deepEqual([1,2,3].map(d=>perft(R,R.initial(),d)),{C:[20,400,8902],N:[22,484,11965],A:[32,988,32027]}[g])
 }
 assert.deepEqual(audit(official,roots.A,play.A,roots.R.slice(0,48)),raw.checks)
 assert.equal(raw.hist.A[17],192)
 for(let x of all)assert.equal(x.z,roots[x.g][x.i][5][x.a])
 let extended=data('A',256000).concat(data('A',64000).filter(x=>x.h<=5))
 return {r,extended:info(extended),natural:summary(play),node:contrast(data),time:contrast(data,-12),match:match(data,16000),counts:raw.hist,checks:raw.checks,variants:raw.variants}
}
if(require.main===module){
 if(process.argv[2]==='measure')fs.writeFileSync("new.json",JSON.stringify(generate()))
 let input=JSON.parse(fs.readFileSync(process.argv[2]==='measure'?'new.json':process.argv[2]||'raw.json','utf8'))
 console.log(JSON.stringify(table(input),null,2))
}


function proofLine(R){
 let g=small('A'),sol=g.solve(),s=g.parse('c8a9e5c9'),p=R.diagram('Kc8 ka9 Re5 *c9'),line=[]
 for(let h=9;h>=0;h--){
  let list=g.kids(...g.unpack(s)),cand=list.filter(x=>sol.win.get(x)===h-1).sort((a,b)=>g.note(s,a).localeCompare(g.note(s,b)))
  let q=g.unpack(s)
  if(sol.win.get(s)!==h||R.legal(p).map(R.uci).sort().join()!=list.map(c=>g.note(s,c)).sort().join())throw Error('line')
  let m=h?g.note(s,cand[0]):''
  line.push([g.desc(s),q[4],q[5],m,h,list.length,!!R.inCheck(p)])
  if(h){s=cand[0];p=R.after(p,R.code(m))[0]}
 }
 return line
}
module.exports={small,solveR,official,proofLine,rulesFactory,perft}
