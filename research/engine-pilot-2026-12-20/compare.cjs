const fs=require("node:fs"),assert=require("node:assert/strict")
let [a,b]=["raw.json","new.json"].map(x=>JSON.parse(fs.readFileSync(x)))
for(let k of ["roots","hist","variants","checks"])assert.deepEqual(a[k],b[k])
const extract=x=>x.runs.filter(t=>t[3]>0).map(t=>[...t.slice(0,6),...t.slice(7)]).sort((u,v)=>JSON.stringify(u).localeCompare(JSON.stringify(v)))
let x=extract(a),y=extract(b)
assert.equal(x.length,y.length)
for(let i=0;i<x.length;i++)assert.deepEqual(x[i],y[i])
for(let d of [a,b]){
 for(let s of Object.values(d.play))for(let r of s)for(let t of r.searches)t.pop()
 for(let r of d.ar)r.splice(8,1)
}
assert.deepEqual(a.play,b.play)
assert.deepEqual(a.ar,b.ar)
console.log("Matched deterministic trials",extract(a).length)

