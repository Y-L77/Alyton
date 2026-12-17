// Reproducible opening sequence counts; not a benchmark of playing strength.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const path = require('node:path');
const cases = [
  ['prototypes/supply-chess/index.html', [20, 400, 8892]],
  ['prototypes/golden-knight-v03/index.html', [32, 988, 32027]],
];
for (const [file, expected] of cases) {
  const html = fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
  const i = html.indexOf('function makeEngine()');
  const j = html.indexOf('\nconst E=', i);
  assert(i >= 0 && j > i, file + ': engine boundaries');
  const E = vm.runInNewContext(html.slice(i, j) + '\nmakeEngine()');
  const st = E.start();
  function perft(d, s) {
    if (!d) return 1;
    const moves = E.legal(st, s);
    if (d === 1) return moves.length;
    let n = 0;
    for (const m of moves) {
      const u = E.make(st, m, s);
      n += perft(d - 1, -s);
      E.unmake(st, m, u);
    }
    return n;
  }
  const observed = [1, 2, 3].map(d => perft(d, 1));
  assert.deepEqual(observed, expected);
  console.log(file, observed.join(', '));
}
