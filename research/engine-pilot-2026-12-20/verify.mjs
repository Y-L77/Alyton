import * as R from '../../alpha/shared/rules.js'
import {search} from '../../alpha/engine/aster.js'
import fs from 'node:fs'
import {strict as assert} from 'node:assert'
let lines=f=>fs.readFileSync(f,'utf8').trim().split(/\r?\n/).slice(1).map(s=>s.split(','))
const ref=fs.readFileSync('rook.bin')
function trans(i,t){let x=i%9,y=(i/9)|0;if(t&1)x=8-x;if(t&2)y=8-y;if(t&4)[x,y]=[y,x];return 9*y+x}
const rep=i=>i%9<=(i/9|0)&&i<45
function probe(b){
 let a=b.b.indexOf(4),w=b.b.indexOf(6),k=b.b.indexOf(-6);if(a<0)return 65534;let t=0;
 while(!rep(trans(w,t)))t++;let j=0;for(let i=0;i<trans(w,t);i++)if(rep(i))j++
 for(let v of [k,a,b.r])j=81*j+trans(v,t)
 return ref.readUInt16LE((4*j+2*b.f[a]+(b.s<0?1:0))*2)
}
function options(p){
 let x={};for(let m of R.legal(p)){let q=R.after(p,m)[0];x[R.uci(m)]=Math.min(65534,1+probe(q))}return x
}
function mates(p){return R.legal(p).filter(m=>R.step(p,m,[R.key(p)]).end==='checkmate').map(R.uci)}
let twin=['b3b4 b1a3 b4b3 a3b1','b3c2 b1a3 c2b3 a3b1'].map(l=>R.replay(l.split(' '),R.diagram('Kb3 Ra5 Re2 ka1 pa2 *b1')).p)
assert.deepEqual(twin[0].b,twin[1].b);assert.deepEqual(twin.map(mates),[['a5a2'],['e2a2']])
let demo=R.diagram('Kh3 Rb6 ki1 *g4'),values=options(demo);assert.deepEqual(Object.entries(values).filter(x=>x[1]<65534),[['b6f6',15]])
console.log('Reserve twins and Rf6 verified',Object.keys(values).length)
assert.equal(R.replay('e5c4 c4e5 e5c4 c4e5'.split(' ')).end,'threefold')
let csv='id,h,budget,move,nodes,depth,ms,after,optimal,win\n',looks=0
for(let [name,id,h,pos,,, , ,list] of lines('roots.csv')){
 if(name!=='A')continue
 let [w,b,r,g]=pos.match(/../g),p=R.diagram('K'+w+' k'+b+' R'+r+' *'+g),vs=options(p)
 assert.deepEqual(vs,Object.fromEntries(list.trim().split(' ').map(t=>{let [a,v]=t.split('=');return [a,+v]})))
 looks+=Object.keys(vs).length
 for(let budget of [2000,16000,-12]){
  let a=search(p,[],budget<0?{ms:-budget}:{nodes:budget,ms:Infinity}),m=R.uci(a.move)
  assert(m in vs)
  csv+=[id,h,budget,m,a.nodes,a.depth,a.ms,vs[m],+(vs[m]==h),+(vs[m]<65534)].join(',')+'\n'
 }
}
console.log('Checked successors',looks);fs.writeFileSync('aster.csv',csv)
