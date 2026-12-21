import {initial,after,step,replay,key,graph,inCheck,ending,code,diagram,legal,pack,unpack,cell,uci} from '../shared/rules.js'
import assert from 'node:assert/strict'
import {material,values} from '../web/material.js'
assert.deepEqual(values,{1:1,2:2,3:3,4:5,5:5,7:3})
const promoted=replay(['a8a9'],diagram('Ka1 ki9 Pa8 *b5'))
assert.equal(material(promoted,1).balance-material(promoted,0).balance,4)
assert.deepEqual(material(promoted,1).captured[1],{})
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

// Castling is one ply. Check each wing from both perspectives.
assert.equal(initial().rights,15)
for(const side of [1,-1])for(const right of [true,false]){
 const r=side===1?'1':'9',home=side===1?'Ke1 Ra1 Ri1 ke9':'ke9 ra9 ri9 Ke1'
 const pos=diagram(home+' *e5',side,side===1?3:12)
 const to=(right?'g':'c')+r,move='e'+r+to,rook=(right?'f':'d')+r
 const {p:q,events:[ev]}=replay([move],pos)
 assert.equal(q.ply,1);assert.equal(q.s,-side);assert.equal(q.rights,0)
 assert.equal(q.b[cell(to)],6*side);assert.equal(q.b[cell(rook)],4*side)
 assert.equal(q.b[cell('e'+r)],0);assert.equal(q.b[cell((right?'i':'a')+r)],0)
 assert.equal(ev.label,right?'O-O':'O-O-O')
 assert.equal(ev.gain,0);assert.equal(ev.loss,0);assert.equal(ev.cap,0)
 assert.equal(ev.castle.rookTo,cell(rook))
 assert.deepEqual(unpack(pack(q)),q)
}
const lane=(extra='',gold='e5',rights=3)=>diagram(('Ke1 Ra1 Ri1 ke9 *'+gold+' '+extra).trim(),1,rights)
for(const f of 'fghbcd'){
 const move='fgh'.includes(f)?'e1g1':'e1c1'
 assert(!valid(lane('P'+f+'1'),move));assert(!valid(lane('',f+'1'),move))
}
for(const f of 'efg')assert(!valid(lane('r'+f+'4+'),'e1g1'))
for(const f of 'edc')assert(!valid(lane('r'+f+'4+'),'e1c1'))
assert(!valid(lane('rf9'),'e1g1')) // a connected rook controls f1
assert(valid(lane('rf6'),'e1g1')) // without connection or reserve it cannot attack
assert(valid(lane('rh6+'),'e1g1'));assert(valid(lane('ri6+'),'e1g1'))
assert(!valid(diagram('Ke1 ke9 *e5',1,3),'e1g1'))
assert.equal(replay(['e1g1'],diagram('Ke1 Ri1 kf9 *e5',1,2)).events[0].label,'O-O+')
const again=replay('i1i2 e5c4 i2i1 c4e5'.split(' '),lane())
assert.deepEqual(again.p.b,lane().b);assert.deepEqual(again.p.f,lane().f)
assert.notEqual(again.keys[0],again.keys.at(-1))
assert(!valid(again.p,'e1g1'));assert(valid(again.p,'e1c1'))
const moved=replay('e1e2 e5c4 e2e1 c4e5'.split(' '),lane()).p
assert.equal(moved.rights,0);assert(!valid(moved,'e1c1')&&!valid(moved,'e1g1'))
const replace=replay(['i2i1','i3i1'],diagram('Ke1 Ri1 Ri3 ke9 ri2+ *g4',-1,2))
assert.equal(replace.p.rights,0)
const old=initial('golden-0.4')
assert.deepEqual(unpack(pack(old)),old)
assert.notEqual(key(old),key({...initial(),rights:0}))
assert.equal(key(old).length,83)
const line='g2g3 a8a7 h1g2 a7a6 g1h3 a6a5 f1e3 a5a4 e1g1'.split(' ')
assert.equal(replay(line).events.at(-1).label,'O-O')
assert.throws(()=>replay(line,old),/Illegal action at ply 9/)
const both=replay('g2g3 d8d7 h1g2 c9e7 g1h3 b9a7 f1e3 d9d8 e1g1 e9c9'.split(' '))
assert.equal(both.p.rights,0)
assert.equal(both.p.f[cell('a8')],1)
assert.equal(both.events.at(-1).loss,1)
assert.equal(both.events.at(-1).tired,1)
assert.deepEqual(replay(both.events).keys,both.keys)
console.log('Castling, checks, vacancies, rights, original rook, legacy key and replay checks passed')
console.log('Rules, legality, perft 32/988/32027, fatigue, swap, promotion, terminal and replay checks passed')
if(process.argv[2]){
 const E=(await import(process.argv[2])).default(),stats={states:0,checks:0,jumps:0,swaps:0,ends:0,captures:0,fatigue:0}
 let seed=745821,rand=n=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)%n)
 for(let t=0;t<80;t++){
  let v=E.start(),counts=new Map(),p=initial('golden-0.4'),keys=[key(p)]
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
