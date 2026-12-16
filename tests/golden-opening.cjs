// Reproduce the one-position opening-node observation, not a resistance benchmark.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname,'../prototypes/golden-knight/index.html'),'utf8');
const E = Function(html.slice(html.indexOf('function makeGame()'),html.indexOf('const workerScript'))+'\nreturn makeGame();')();
const b=E.start();
assert.equal(E.legal(b,1).length,29);
for(const [depth,nodes] of [[2,146],[4,2431],[6,55116]]) {
  const r=E.search(b,1,depth,135000);
  assert.equal(r.depth,depth); assert.equal(r.nodes,nodes); assert.equal(r.move,3299);
  console.log({depth,nodes,move:'e5-f7'});
}
