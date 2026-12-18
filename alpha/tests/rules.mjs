import {initial,after,step,replay,key,graph,inCheck,ending,code,diagram,legal,pack,unpack,cell,uci} from '../shared/rules.js'
import assert from 'node:assert/strict'
const p=initial()
assert.equal(legal(p).length,32)
function count(p,d){const ms=legal(p);return d===1?ms.length:ms.reduce((v,m)=>v+count(after(p,m)[0],d-1),0)}
assert.equal(count(p,2),988);assert.equal(count(p,3),32027)
assert.deepEqual(unpack(pack(p)),p)
const seq='e5c4 c4e5 e5c4 c4e5'.split(' ')
assert.equal(replay(seq).end,'threefold');assert.throws(()=>replay([...seq,'a2a3']))
let a=replay('h2h4 f9g7 i2i4 g7h5'.split(' ')).p,b=replay('i2i4 f9g7 h2h4 g7h5'.split(' ')).p
assert.deepEqual(a.b,b.b);assert.notEqual(key(a),key(b))
assert(legal(a).includes(code('i4h5'))&&!legal(b).includes(code('i4h5')))
let c=diagram('Ka1 ki9 Rc5 *e4')
assert(graph(c).seed[cell('c5')]);assert(graph(c).on[cell('c5')])
assert(!legal(c).includes(code('e4c5')))
let d=diagram('Ka1 ke9 Ge4 re8 *b5')
assert(legal(d).includes(code('e4b5')))
let z=after(d,code('e4b5'))[0];assert.equal(z.r,cell('e4'));assert.equal(z.b[cell('b5')],7)
assert(!legal(diagram('Ka1 ki9 Ge4 *b5')).includes(code('e4b5')))
const valid=(p,m)=>legal(p).includes(code(m))
const queen=diagram('Ka1 ki9 Qe4 *h2')
assert(valid(queen,'e4e7')&&!valid(queen,'e4e8')&&valid(queen,'e4g6')&&!valid(queen,'e4h7'))
const pawn=diagram('Ka1 ki9 Pc4 pb3 *h2')
assert(valid(pawn,'c4c3')&&!valid(pawn,'c4b3'))
assert.equal(replay(['a8a9'],diagram('Ka1 ki9 Pa8 *b5')).p.b[cell('a9')],5)
const mate=replay(['a5a2'],diagram('Kb3 Ra5+ Re2 ka1 pa2 *b1'))
assert.equal(mate.end,'checkmate')
assert.equal(ending(diagram('Ka3 ka1 Rc1+ *b1',-1),[]),'stalemate')
const indirect=diagram('Ka1 Bh8 Rh3 kb9 *d2')
assert(graph(indirect).on[cell('h3')])
assert(!step(initial(),0,[]))
console.log('Rules, legality, perft 32/988/32027, fatigue, swap, promotion, terminal and replay checks passed')
if(process.argv[2]){
 const E=(await import(process.argv[2])).default(),stats={states:0,checks:0,jumps:0,swaps:0,ends:0,captures:0,fatigue:0}
 let seed=745821,rand=n=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)%n)
 for(let t=0;t<80;t++){
  let v=E.start(),counts=new Map(),p=initial(),keys=[key(p)]
  E.recordPosition(v,1,counts)
  for(let i=0;i<110;i++){
   const g=graph(p),h=E.network(v),ms=legal(p,g).sort((a,b)=>a-b)
   assert.deepEqual(p.b,v.b);assert.deepEqual(p.f,v.f);assert.equal(p.r,v.r)
   assert.deepEqual(g.on,h.connected);assert.deepEqual(g.active,h.sup)
   assert.deepEqual(ms,E.legal(v,p.s).sort((a,b)=>a-b));assert.equal(inCheck(p),E.checked(v,p.s))
   const end=ending(p,keys,g,ms);assert.equal(end,E.terminal(v,p.s,counts,h,ms));stats.states++
   stats.checks+=+inCheck(p);stats.fatigue+=+p.f.some(Boolean)
   if(end){stats.ends++;break}
   let m=ms.find(m=>m%81===p.r)??ms[rand(ms.length)]
   const r=step(p,m,keys);stats.jumps+=+r.event.jump;stats.swaps+=+r.event.swap;stats.captures+=+(r.event.cap>0)
   E.make(v,m,p.s);p=r.q;keys.push(r.k);E.recordPosition(v,p.s,counts)
  }
 }
 console.log('Differential (seed 745821)',JSON.stringify(stats))
}
