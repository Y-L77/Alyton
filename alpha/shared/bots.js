// Budgets are also the stable keys on existing and saved tables.
// Every legal action occupies one equal interval of the unit interval.
export function randomMove(moves,random=Math.random){
 return moves.length?moves[Math.floor(random()*moves.length)]:-1
}
export const BOTS=[
 {name:'Alpha',level:'Baby',budget:250,rating:100,random:true},
 {name:'Beta',level:'Beginner',budget:1000,rating:400,maxDepth:2,q:0},
 {name:'Gamma',level:'Intermediate',budget:3500,rating:1000,maxDepth:4,q:2},
 {name:'Delta',level:'Max',budget:8000,rating:2000,maxDepth:14,q:2}
]
export const botProfile=budget=>BOTS.find(b=>b.budget===budget)??BOTS[1]
