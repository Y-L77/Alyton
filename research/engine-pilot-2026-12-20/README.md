# Alyton · Engine difficulty pilot

20 December 2026 · Golden Knight 0.5 · private working research

Open **Alyton-Difficulty.html** locally for the searchable report, tables, graphs and interactive mate study. GitHub displays the source. The file works offline. The study uses Y-L77/Alyton at `9ea309ac685b6abcb9df6ba0be0821b0b873022b`. No published game code or rules were changed.

## Verdict

The common C++ engine kept the win at 16,000 visits on 105/192 selected Alyton rook studies versus 192/192 in each chess control. It found a shortest win on 99/192 versus 166/192 in chess. The fraction of win-preserving choices has no overlap between the two samples. This is evidence about specific endgame decisions. It falls short of the predefined stronger criterion for a search-resistance interpretation. The Arimaa trials cover exact races and full-board turn counts. No general ranking follows.

## Read the records

Use a fresh working copy for new measurements. The native executables write CSV files with fixed names, so preserve this folder as the frozen evidence. Python 3.10+ with standard library, Node 22+ and GCC 14 with C++17 suffice. Measurements used MinGW on Windows. Run from this directory. Use `./retro.exe` and `./exact.exe` on Windows. Use `python3` if that is the name of your Python interpreter.

```sh
python primary.py
node pilot.cjs
node crosscheck.cjs
```

The first two commands regenerate summaries. The third independently constructs the complete rook and rabbit solutions, checks 13,491 first-choice labels in the primary data and validates the illustrated line. Assertions are intentional. No network requests or package installation are needed with the stated runtimes.

## Rerun the measurements

```sh
g++ -std=c++17 -O3 retro.cpp -o retro
g++ -std=c++17 -O3 exact.cpp -o exact
./retro rook 4 1 1 1 save > retro.log
./exact
node verify.mjs
python primary.py
node pilot.cjs measure
node compare.cjs
```

The archive includes the pinned rule module and Aster under alpha/. On the research branch verify.mjs imports the same files from the repository root. The binary rook table is regenerated locally, about 64 MB, little-endian uint16. Expected SHA-256 is `23c5c832b00fb0a64b1b126e58fcb58975a96f1c35fd7fa4734ed1574c056e81`. A full run can take several minutes. Time-limited choices and measurements will vary. For comparable timings run serially without other load. The original draw and move order use GNU libstdc++ and V8. Alternative standard-library shuffle implementations can change timing order. Exact labels should agree.

The secondary driver writes new.json. compare.cjs checks it against raw.json, excluding elapsed times and time-limited choices. It checks all 5,664 node-budget records, the census, all sampled positions, control studies, perft and exact ablations. The independent solver uses a memory-resident map of won states. Do not disable assertions.

## Data dictionary

Game C means chess, N means ordinary chess on a 9×9 board with an empty i-file, A means Alyton, R means Arimaa. All player-controlled turns are full turns. Search visits count recursive calls. A time budget is stored as a negative number of milliseconds.

- PLAN.md records the local contract written before measurements. The extra JavaScript sample, five-turn races, exact interaction rerun and 256k extension are secondary.
- retro.cpp is the earlier Astra single-man solver rerun on the rights-free subgame. rook.csv and retro.log record the histogram and counters. Zero side is White, reserve is the initial rook flag. Distance 65534 means draw. The earlier 160-ply statistic is redundant here.
- exact.cpp implements the primary small-position generator, chess fixed-point solver, bounded race solver and common engine. census.csv lists the White-to-play no-reserve counts. R records the three-turn stratum only.
- roots.csv lists all original roots. Position strings concatenate white king, black king, rook and gold, with a dash for absence. R strings use Gold rabbit, Silver rabbit and two dashes. Values map first moves to total optimal finish distance including that move. A 65534 for R means no forced win by turn three, with no later result inferred. Rabbit moves name the initial and resulting square. Alternative paths merge, and a single representative trap square denotes death.
- exact.csv contains 8,736 decisions. Tier 0 is material, 1 positional. kept counts visits through the last completed iteration. after is the chosen action label. optimal means fastest. win is win preservation for rooks and bounded success for the original race task. score is an internal search score. cuts counts alpha-beta cutoffs.
- aster.csv contains the pinned engine’s 576 original decisions. A clock interruption during one node-limited trial is retained. Do not average its elapsed time into a speed claim.
- primary.py and primary.json give the primary summaries. Arrays by budget contain W count, F count, mean depth, mean nodes, mean ms, pooled visits/s and depth-zero count. The gap arrays give estimate, lower and upper endpoints.
- pilot.cjs is a self-contained independent replay, secondary measurement and statistics script. Its official module and instrumented controls derive from the pinned game. Its race solver signs first moves positive for wins and negative for losses. The full Arimaa generator is used separately. It groups completed turn results while counting atomic paths. Seed offsets and traversal orders are explicit in code.
- raw.json contains secondary roots as [game,id,horizon,placement,quiet,moveValues]. Quiet means all fastest moves avoid check. Zero label is a draw. For R a negative value is a loss in that many turns. The extra Gold five-turn census starts at ID 48.
- raw.json runs rows are [game,id,tier,budget,nodes,kept,elapsedMs,completedDepth,choice,score,cuts,chosenValue]. Tier 2 is Aster (kept and cuts unavailable, stored as zero), 3 enhanced ordering with safe cache limits, 4 static one ply. At 256k only the 96 longer roots are stored. The other roots were already proved. The replication includes a subset of 48 Aster searches at 16k. IDs are local to each sample.
- play entries store move paths, root actions and fixed-depth searches as [move,score,nodes,cuts,ms]. Empty move and null score identify a node cap. F removes fatigue, E gold seeding, S the need for supply, G the neutral, J shared jumps, X swaps and B retreats. Combined letters remove both. The variants array stores exact interaction counts on a common diagram domain. The ar rows give [id,seed,ply,distinctFirstDisplacements,singleStarts,uniqueTurns,parses,expandedPartialPositions,ms,history]. Decode boards by subtracting 71 from each of the first 64 character codes, then read the side suffix. Strengths are 1 through 6.
- analysis.json gives secondary summaries. r entries list sample size, W, F, mean depth, elapsed ms, visits, conditional delay, random W, random F, terminal-score count, pooled visits/s, depth-zero count. natural entries list n, mean legal, perft2, d2 nodes, d1–d2 agreement, d3 completed, d1–d3 and d2–d3 agreement, then changes relative to A in moves, perft2, d2 visits, disagreement with A, and completed d3 throughput and effective width. Changes relative to A are meaningful for paired ablations only.

The extra validation run is retained as validation.json with its companion validation-summary.json. Copy validation.json to new.json to check the recorded comparison without running the timed sweep.

## Reliability

The primary C++ run predates the interrupt. After reconnection the compact secondary code was corrected to recognize third occurrences beginning at ply four and to restrict score reuse. The old affected outcomes are superseded. The JavaScript binary choices are independently regenerated from the code. The HTML describes limitations adjacent to the results. All diagrams were generated from the recorded states. No external engine ratings or cross-game scales were used.

