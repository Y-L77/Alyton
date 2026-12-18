import {diagram,initial,key,legal,step} from '../shared/rules.js'
import {search} from '../engine/aster.js'
import {baseline} from '../engine/baseline.js'
import assert from 'node:assert/strict'
import {randomMove} from '../shared/bots.js'
const opening=legal(initial())
assert.equal(randomMove([]),-1)
for(const [i,m] of opening.entries())assert.equal(randomMove(opening,()=>(i+.5)/opening.length),m)
for(let fn of [baseline,search]){
 const p=initial(),k=key(p),r=fn(p,[k],{nodes:900,ms:Infinity})
 assert(legal(p).includes(r.move));assert(r.nodes<=900);assert.equal(key(p),k)
 assert.equal(fn(p,[k,k,k]).move,-1)
 const w=diagram('Kb3 Ra5+ Re2 ka1 pa2 *b1'),out=fn(w,[key(w)],{nodes:2500,ms:Infinity})
 assert.equal(step(w,out.move,[key(w)]).end,'checkmate')
 console.log(r)
}
