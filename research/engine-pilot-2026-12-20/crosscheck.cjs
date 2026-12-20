// Recompute both sets' child labels with the independent full-orientation solver.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {small,solveR,official,proofLine,rulesFactory,perft}=require('./pilot.cjs')
assert.equal(official.replay('e5c4 c4e5 e5c4 c4e5'.split(' ')).end,'threefold')
const C=rulesFactory('C'),p=C.initial()
p.b.fill(0)
for(let [i,s] of 'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R'.split('/').entries()){
 let j=0;for(let a of s)if(+a)j+=Number(a);else p.b[9*(7-i)+j++]='.PNBRQK'.indexOf(a.toUpperCase())*(a.toUpperCase()===a?1:-1)
}
assert.deepEqual([1,2,3].map(d=>perft(C,p,d)),[48,2039,97862])
const rows=fs.readFileSync('roots.csv','utf8').trim().split(/\r?\n/).slice(1).map(x=>x.split(','))
let cnt=0, legal=0,rr=0
for(let g of ['C','N','A','R']){
 let G=small(g),v=g==='R'?solveR().val:G.solve().win
 for(let [name,id,h,pos,n,opt,w,quiet,vals] of rows.filter(x=>x[0]===g)){
  let s=G.parse(pos),k=G.kids(...G.unpack(s)),values=Object.fromEntries(vals.trim().split(' ').map(x=>x.split('=')))
  assert.equal(k.length,+n)
  for(let j of k){
   let m=G.note(s,j)
   let x=g==='R'?(v.get(j)===-98?3:65534):(v.has(j)?1+v.get(j):65534)
   assert.equal(+values[m],x);cnt++
  }
  if(g==='A'){
   let [a,b,c,d]=pos.match(/../g)
   let p=official.diagram('K'+a+' k'+b+' R'+c+' *'+d)
   assert.deepEqual(official.legal(p).map(official.uci).sort(),Object.keys(values).sort());legal+=k.length
  }
  if(g==='R')rr++
 }
}
console.log('Checked',cnt,'primary action labels including',legal,'official Alyton moves and',rr,'races')
let pv=proofLine(official);assert.equal(pv.at(-1)[5],0);assert(pv.at(-1)[6]);console.log(JSON.stringify(pv))
