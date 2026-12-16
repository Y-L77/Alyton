// Reproduce with: node tests/supply-smoke.cjs (Node 18+; no dependencies).
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '../prototypes/supply-chess/index.html'), 'utf8');
const code = html.slice(html.indexOf('function makeEngine()'), html.indexOf('const E=makeEngine()'));
const E = Function(code + '\nreturn makeEngine();')();
const sq = x => (Number(x[1])-1)*8 + 'abcdefgh'.indexOf(x[0]);
const name = i => 'abcdefgh'[i%8] + (1+(i>>3));
const move = (a,b) => sq(a)*64+sq(b);
const board = setup => { const b = new Int8Array(64); for(const [x,p] of Object.entries(setup)) b[sq(x)]=p; return b; };
const isolated = (b,s) => { const n=E.network(b); return Array.from(b.keys()).filter(i=>b[i]*s>0&&!n.sup[i]).map(name); };
const start=E.start();
assert.equal(E.legal(start,1).length,20);
assert.deepEqual(isolated(start,1),[]); assert.deepEqual(isolated(start,-1),[]);
assert(E.legal(start,1).includes(move('e2','e4')));
const original=start.slice(); const u=E.make(start,move('e2','e4'));
assert.deepEqual(isolated(start,1),['g1','h1','h2','e4']);
E.unmake(start,move('e2','e4'),u); assert.deepEqual(start,original);
// The owner's screenshot, reconstructed by visible piece positions; history is not asserted.
const photo=board({a1:4,e1:6,h1:4,b2:1,c2:1,f2:1,g2:1,c3:1,d3:3,e3:3,f3:2,h3:1,a4:-1,a6:-1,c7:-1,d7:-6,e7:-1,f6:-1,g5:-1,h5:-1,a8:-4,f8:-3,h8:-4});
const net=E.network(photo);
assert(net.edges.some(([a,b])=>a===sq('a1')&&b===sq('e1'))); assert.equal(net.sup[sq('a1')],1);
assert.deepEqual(isolated(photo,1),['b2','c2','c3','d3']); assert.deepEqual(isolated(photo,-1),['a4']);
// Isolated rook can move quietly but cannot capture. Reconnecting restores capture.
const test=board({a1:6,d4:4,d6:-2,h8:-6});
assert.equal(E.network(test).sup[sq('d4')],0);
assert(!E.legal(test,1).includes(move('d4','d6')));
assert(E.legal(test,1).includes(move('d4','a4')));
E.make(test,move('d4','a4')); assert.equal(E.network(test).sup[sq('a4')],1);
// A blocker severs the only rook-to-king connection; clearing it restores supply.
const block=board({a1:6,a4:4,h8:-6});
assert.equal(E.network(block).sup[sq('a4')],1); block[sq('a2')]=-2;
assert.equal(E.network(block).sup[sq('a4')],0); block[sq('a2')]=0;
assert.equal(E.network(block).sup[sq('a4')],1);
// A rook aligned with the enemy king gives check only when supplied.
const check=board({a1:6,d4:4,d8:-6}); assert.equal(E.checked(check,-1),false);
check[sq('a4')]=4; assert.equal(E.checked(check,-1),true);
// Search returns a legal action and leaves the caller's board unchanged.
const best=E.search(original,1,2,400,0);
assert(E.legal(original,1).includes(best.move)); assert.deepEqual(original,E.start());
console.log('PASS: start, e4, make/unmake, screenshot, isolation, reconnection, blocker, check, search');
