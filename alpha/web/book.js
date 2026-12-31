import {diagram,initial,replay,coord,graph} from '/shared/rules.js'
import {values} from '/material.js'
import {icon,piece,scene,logo} from '/art.js'
export function about(){
 return `<article class="reading"><div class="widepic">${scene()}</div><p class="kicker">The Alyton notebook</p>
 <h1>Can a game be easy to learn and difficult for a computer to play well?</h1>
 <p class="lead">That’s the question that started Alyton. Alyton gives you two armies, one piece you both control, and a very good reason to look twice before making a threat.</p>
 <h2>One move, two networks</h2>
 <p>Imagine tracing a wire between two friendly pieces whenever either one protects the other. Ignore pins for this purpose. Follow the wires back to the king and everyone on that path has supply. Break the last route and a whole wing might lose the ability to capture. It can still move quietly.</p>
 <div class="experiment"><div id="demo"></div><section><h3>Try breaking the link</h3><p>The rook on g5 feeds the bishop on g7. Move the shared knight one jump and watch the two pieces lose their source. Then trace the shortest path back.</p><button data-do="demo" class="primary">Move gold</button><p id="explain"></p></section></div>
 <details><summary>What does “connected” mean?</summary><p>Build a separate undirected graph for each side. A component is supplied when it intersects the roots. Those are the king and any friendly piece a knight jump from gold. The shared piece also blocks sliding lines. A graph traversal answers the immediate question efficiently. Predicting which components will still have power after a reply is a separate problem.</p></details>
 <h2>Checkmate, with a memory</h2>
 <p>When a piece loses its connection, it has a last reserve. It can still capture on its next turn. A player who remembers which rook had a working link can find a mate that the diagram alone conceals.</p>
 <p><a href="#learn">Read the rules</a></p>
 <details><summary>How long does the memory last?</summary><p>For a surviving piece, call true connectivity <i>C</i> and reserve <i>F</i>. Primes mean after the move. Let <i>I</i> indicate that the opponent moved.</p><p class="formula">F′ = ¬C′ ∧ (C ∨ (I ∧ F))</p><p>On your own turn the old reserve drops out. After both sides have acted, starting reserves no longer distinguish two lines following the same legal moves. Repetition still needs the earlier position counts.</p></details>
 <h2>Whose knight is it, anyway?</h2>
 <p>There’s no permanent answer. Gold can reconnect your rook and hand the opponent a check on the very next turn. The mounted General has a stranger option. Only when an active enemy attacks it can it exchange places with gold anywhere on the board. King safety still applies.</p>
 <p>Even the pawns can back away. An empty square straight behind a pawn is a legal retreat. It still captures diagonally forward. That gives you a way to rebuild a broken chain. It also lets an opening wind itself back to the beginning.</p>
 <h2>What would count as success?</h2>
 <p>Solving a game means establishing what perfect play achieves. Playing it well means finding good decisions with the time and memory available. Chess shows how far those two targets can sit apart. Arimaa’s compound turns inspired another question. Could one action carry the consequences of several?</p>
 <p>Earlier experiments tried a shrinking board and a chamber mechanic. Supply Chess kept ordinary geometry and made captures depend on friendly connections. Golden Knight added a common source that changes both sides at once. The current rule draws after the same full position occurs three times.</p>
 <details><summary>Two things you can verify here</summary><p>Count the opening choices. Eighteen pawn advances, six knight or rider moves and eight jumps of gold make 32. That number describes the first turn. It says little about the quality of a computer’s choices. Next try two round trips with gold. The third occurrence is a draw, even though no other piece moved.</p><p>There are finitely many arrangements, reserve masks, castling rights and sides to move. A game continuing forever would necessarily repeat a full position three times. This proves termination and gives no useful estimate of ordinary game length.</p></details>
 <p>Does a stronger evaluator learn the network quickly? Which positions do people see more clearly? Can a player deliberately make an engine waste its search on harmless jumps? Those remain open questions. Alyton has no established computational hardness result or demonstrated advantage against engines.</p>
 <a class="primary" href="#learn">Read the rules</a></article>`
}
export function credits(){
 return `<article class="reading credit lowkey"><div class="creditMark">${piece(8)}</div><h1>hi.</h1><p>i made alyton because i thought it would be fun to see what happens when chess becomes a game about connections. it started as a little math experiment and turned into something i actually wanted to play.</p><p>still figuring things out. if you find a bug or have a cool idea, feel free to send it my way.</p><p>thanks for playing :)</p><div class="creditLinks"><a href="https://github.com/Y-L77" target="_blank" rel="noopener noreferrer">github ↗</a><button class="link" data-do="report">send feedback</button></div><details><summary>project notes & acknowledgments</summary><p>Built with AI-assisted research and development. Earlier chess and Arimaa research helped inspire the design. The pieces and sounds were made for this project. <a href="#about">More about the game and the research.</a></p></details></article>`
}
export function rulesPage(video){
 const rows=[
  [6,'King','One square in any direction. Never leave your king in check. Checkmate wins.'],
  [5,'Queen','Up to three squares straight or two diagonally. Cannot jump over pieces.'],
  [4,'Rook','Any distance in a straight line, with a clear path.'],
  [3,'Bishop','Any distance diagonally, with a clear path.'],
  [2,'Knight','Jumps in an L shape, two squares one way and one perpendicular.'],
  [1,'Pawn','One square forward, or two from its home rank if clear. Captures diagonally forward. It can retreat one empty square, but cannot capture backward. Reaching the far rank promotes to a queen.'],
  [7,'General','Moves like a knight. If an active enemy attacks it, it can instead swap with the Golden Knight, even when disconnected.'],
  [8,'Golden Knight','Either player may move it to an empty knight destination instead of moving their own piece. It blocks sliding pieces, cannot capture or be captured, and never attacks.']
 ]
 return `<article class="reading rules"><p class="kicker">How to play</p><h1>The rules</h1>${video?'<a class="rulesFilm" href="https://www.youtube.com/watch?v='+video+'" target="_blank" rel="noopener noreferrer">'+icon('play',18)+' Watch the 60-second guide</a>':''}<p class="lead">Alyton is played on a 9 × 9 board. White goes first, and you make one move per turn. Your goal is checkmate.</p>
 <h2>Supply</h2><p>Friendly pieces are connected whenever either geometrically protects the other. A chain leading to your king or to a friendly piece a knight jump away from gold gives the whole chain supply. Pins and inactivity do not remove friendly links.</p><div class="ruleStatus"><p><i class="disc live"></i><b>Supplied</b><span>Can move, capture and give check.</span></p><p><i class="disc tired"></i><b>Reserve</b><span>A newly disconnected piece can capture on its next own turn and give check while its reserve lasts. The reserve expires after that turn unless it reconnects. Reserve does not supply other pieces.</span></p><p><i class="disc sleep"></i><b>Inactive</b><span>Can move to empty squares but cannot capture or give check. An eligible General can still swap with gold.</span></p></div>
 <h2>The pieces</h2><div class="rulePieces">${rows.map(([n,t,d])=>'<div>'+piece(n)+'<section><h3>'+t+(values[n]?'<span class="pieceValue">'+values[n]+(values[n]===1?' point':' points')+'</span>':'')+'</h3><p>'+d+'</p></section></div>').join('')}</div>
 <h2>Reading the material score</h2>
 <p>Each player’s row shows the pieces they’ve captured. The signed number compares the material still on the board. If you trade a rook for a knight, you give up 5 points and take 2. From an even position, that leaves you at −3. Promoting a pawn to a queen adds 4 points.</p>
 <p>These values are estimates. A queen’s shorter range makes 5 points a reasonable starting value alongside a rook. A pawn can retreat, rebuild a supply route and regain its double step on the home rank. Its 1 point is a baseline that can understate what it does for a particular position.</p>
 <p>We need to analyze more games to refine these estimates and learn how much supply changes each piece’s value. Neither king nor the shared Golden Knight counts toward material. Checkmate wins regardless of the score.</p>
 <h2>Castling</h2><p>With both king and relevant original rook unmoved and all three squares between them clear, move the king from e to g or e to c. The rook crosses to f or d. Your king must be safe before, during and after the move. There is no en passant.</p>
 <h2>Ending the game</h2><p>Checkmate wins. Stalemate draws. A third identical full position automatically draws: the board, side to move, Golden Knight, reserves and castling rights must match. There is no fixed turn limit.</p><a class="primary" href="#play">Play vs bot</a></article>`
}
