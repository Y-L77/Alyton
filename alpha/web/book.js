import {diagram,initial,replay,coord,graph} from '/shared/rules.js'
import {icon,piece,scene,logo} from '/art.js'
export const lessons=[
 ['A familiar opening','begin','e2e4','The board grew a file. The goal is still checkmate. Move the e-pawn two squares from e2 to e4. A pawn on its home rank can double-step if the path is clear.','The king still lives on e1. The rider on its right is the General.'],
 ['A shorter crown','Ka1 ki9 Qe4 *h2','e4e7','The queen can slide three squares straight or two diagonally. Take it to the farthest legal square up the e-file.','A shorter reach changes both attack and support. Rooks, bishops, kings and knights keep their familiar geometry.'],
 ['Walk it back','Ka1 ki9 Pc4 pb3 *h2','c4c3','The c4 pawn can step back into empty space. Try c3. The pawn on b3 is safe from it, since a pawn only captures forward.','Walk back to the starting rank and a double-step becomes possible again. Reaching the far rank promotes to a short queen.'],
 ['Find the wire','Ka1 Rh4 Bh7 ki9 *e6','h4a4','The pieces on the h-file share a link, but have no source. Slide Rh4 to a4 to connect to the king. Inactive pieces can still move to empty squares.','Whenever either friendly piece geometrically protects the other, the link works both ways. Chains touching your king have supply.'],
 ['Borrow the knight','Ka1 Rg5 Bg7 ki9 *c6','c6e5','Either player can move the gold knight. Jump from c6 to e5. Watch the rook on g5 and the bishop linked to it.','A piece a knight jump from gold can power a whole group. Gold has no attack, cannot be taken and can power the enemy too.'],
 ['An escape clause','Ka1 ke9 Ge4 re8 *b5','e4b5','The General rides like a knight. An active enemy rook attacks it down the e-file. Trade places with the Golden Knight on b5.','The exchange costs the whole turn and can cross any distance. A threat can give your opponent an escape.'],
 ['One last spark','Kb3 Ra5 Re2 ka1 pa2 *b1','b3b4 b1a3 b4b3 a3b1 a5a2','Play both colors. Reconnect the rook with Kb4, jump gold to a3, then return both pieces. The board looks the same. Use the amber rook to take a2.','The rook kept a reserve after losing its link. It could still take on a2 and give mate. A reserve runs out on its owner’s next action unless true supply returns.'],
 ['The third echo','begin','e5c4 c4e5 e5c4 c4e5','Move the shared knight between e5 and c4, playing both sides. Repeat the round trip.','The third occurrence draws automatically. Placement, Golden Knight, side, reserve and castling rights must all match. There is no turn cap.'],
 ['Close the net','Kb3 Ra5 Re2+ ka1 pa2 *b1','e2a2','Same geometry as the earlier trap, different reserve. Only one rook can take. Deliver mate on a2.','The king has no safe escape and cannot move gold to stop the check. An unchecked side with no move would draw by stalemate.'],
 ['Castle to safety','Ke1 Ra1 Ri1 ke9 *e5','e1g1','Select the king on e1. Both rooks are still home. Choose O-O on g1 to castle to the right.','The king moved two squares and the rook crossed to f1 in one turn. On the other wing, O-O-O sends the king to c1 and the rook to d1. Neither piece may have moved. Clear all three squares between them and keep the king safe at every step.',3]
]
export function lessonAt(index,ply){
 const [title,base,line,task,reward,rights]=lessons[index]
 const moves=line.split(' '),start=base==='begin'?initial():diagram(base,1,rights)
 return {...replay(moves.slice(0,ply),start),title,moves,task,reward}
}
export function about(){
 return `<article class="reading"><div class="widepic">${scene()}</div><p class="kicker">The Alyton notebook</p>
 <h1>Can a game be easy to learn and difficult for a computer to play well?</h1>
 <p class="lead">That’s the question Yipeng Lu started with. Alyton gives you two armies, one piece you both control, and a very good reason to look twice before making a threat.</p>
 <h2>One move, two networks</h2>
 <p>Imagine tracing a wire between two friendly pieces whenever either one protects the other. Ignore pins for this purpose. Follow the wires back to the king and everyone on that path has supply. Break the last route and a whole wing might lose the ability to capture. It can still move quietly.</p>
 <div class="experiment"><div id="demo"></div><section><h3>Try breaking the link</h3><p>The rook on g5 feeds the bishop on g7. Move the shared knight one jump and watch the two pieces lose their source. Then trace the shortest path back.</p><button data-do="demo" class="primary">Move gold</button><p id="explain"></p></section></div>
 <details><summary>What does “connected” mean?</summary><p>Build a separate undirected graph for each side. A component is supplied when it intersects the roots. Those are the king and any friendly piece a knight jump from gold. The shared piece also blocks sliding lines. A graph traversal answers the immediate question efficiently. Predicting which components will still have power after a reply is a separate problem.</p></details>
 <h2>Checkmate, with a memory</h2>
 <p>When a piece loses its connection, it has a last reserve. It can still capture on its next turn. A player who remembers which rook had a working link can find a mate that the diagram alone conceals.</p>
 <p><a href="#learn/6">Play the two-rook example</a></p>
 <details><summary>How long does the memory last?</summary><p>For a surviving piece, call true connectivity <i>C</i> and reserve <i>F</i>. Primes mean after the move. Let <i>I</i> indicate that the opponent moved.</p><p class="formula">F′ = ¬C′ ∧ (C ∨ (I ∧ F))</p><p>On your own turn the old reserve drops out. After both sides have acted, starting reserves no longer distinguish two lines following the same legal moves. Repetition still needs the earlier position counts.</p></details>
 <h2>Whose knight is it, anyway?</h2>
 <p>There’s no permanent answer. Gold can reconnect your rook and hand the opponent a check on the very next turn. The mounted General has a stranger option. Only when an active enemy attacks it can it exchange places with gold anywhere on the board. King safety still applies.</p>
 <p>Even the pawns can back away. An empty square straight behind a pawn is a legal retreat. It still captures diagonally forward. That gives you a way to rebuild a broken chain. It also lets an opening wind itself back to the beginning.</p>
 <h2>What would count as success?</h2>
 <p>Solving a game means establishing what perfect play achieves. Playing it well means finding good decisions with the time and memory available. Chess shows how far those two targets can sit apart. Arimaa’s compound turns inspired another question. Could one action carry the consequences of several?</p>
 <p>Earlier experiments tried a shrinking board and a chamber mechanic. Supply Chess kept ordinary geometry and made captures depend on friendly connections. Golden Knight added a common source that changes both sides at once. The current rule draws after the same full position occurs three times.</p>
 <details><summary>Two things you can verify here</summary><p>Count the opening choices. Eighteen pawn advances, six knight or rider moves and eight jumps of gold make 32. That number describes the first turn. It says little about the quality of a computer’s choices. Next try two round trips with gold. The third occurrence is a draw, even though no other piece moved.</p><p>There are finitely many arrangements, reserve masks, castling rights and sides to move. A game continuing forever would necessarily repeat a full position three times. This proves termination and gives no useful estimate of ordinary game length.</p></details>
 <p>Does a stronger evaluator learn the network quickly? Which positions do people see more clearly? Can a player deliberately make an engine waste its search on harmless jumps? Those remain open questions. Alyton has no established computational hardness result or demonstrated advantage against engines.</p>
 <a class="primary" href="#learn">Learn on the board</a></article>`
}
export function credits(){
 return `<article class="reading credit"><div class="artist">${scene()}${piece(8)}<span>lunai <i>/</i> after hours</span></div>
 <p class="kicker">Made by Yipeng Lu / lunai</p><h1>hi, i’m lunai.</h1>
 <p class="lead">I started Alyton because I wanted to know whether a little mathematics could make a computer hesitate.</p>
 <p>Then I had to figure out why the left rook was still connected. Honestly, I like that question just as much. You can spend an evening thinking about how to measure intelligence and still miss a perfectly good line along the back rank.</p>
 <p>I wanted a game I’d actually want to play again, even if the computer ends up being very good at it. If you find a move that makes you stop and stare for a second, save the game. That’s the part I care about.</p>
 <p class="signature">— lunai</p>
 <h2>Who did what</h2><p>Yipeng Lu created Alyton, directs the research and made the design and playtesting decisions. This project uses AI assistance. GPT‑6.2 High helped implement Luna, an independent classical-chess control. Astra contributed mathematical investigation and computational criticism of the supply idea. ChatGPT and Codex assisted with prototypes, writing, programming, interface design, illustrations and tests for this release.</p>
 <h2>From the workbench</h2><dl><dt>15 Dec 2026</dt><dd>Alyton begins. A chessboard becomes a network.</dd><dt>16–17 Dec</dt><dd>Supply Chess, Relay Chamber and earlier experiments lead to the nine-file Golden Knight. Luna becomes a control.</dd><dt>18 Dec</dt><dd>Production alpha. The v0.4 rules use full-state threefold repetition. The Aster opponent gets its own search.</dd><dt>v0.5</dt><dd>Both wings gain castling. The board shows the supply network and traces the selected route in green.</dd></dl>
 <h2>Reading and materials</h2>
 <p>Chess and Arimaa shaped the question. <a href="https://www.icosahedral.net/downloads/djwu2015arimaa_color.pdf" target="_blank" rel="noopener">David Wu’s Arimaa work</a> illuminates practical search. <a href="https://doi.org/10.4230/LIPIcs.FUN.2024.27" target="_blank" rel="noopener">Rin and Schipper’s generalized Arimaa result</a> illustrates what a complexity proof actually requires.</p>
 <p>Original vector pieces and landscapes, synthesized sounds and system typefaces. The game runs on browser JavaScript, Cloudflare Workers and D1 through ChatGPT Sites. Node and SQLite support local development. Playwright checks the interface.</p>
 <p><a href="https://github.com/Y-L77" target="_blank" rel="noopener">Y-L77 on GitHub</a> · <a href="#about">Research notebook</a> · <button class="link" data-do="report">Send feedback</button></p></article>`
}
