// Budgets are also the stable keys on existing and saved tables.
// Bound search depth on the two easiest levels, even on a fast device.
export const BOTS=[
 {name:'Alpha',level:'Baby',budget:250,maxDepth:1,q:0},
 {name:'Beta',level:'Beginner',budget:1000,maxDepth:2,q:0},
 {name:'Gamma',level:'Intermediate',budget:3500,maxDepth:4,q:2},
 {name:'Delta',level:'Max',budget:8000,maxDepth:14,q:2}
]
export const botProfile=budget=>BOTS.find(b=>b.budget===budget)??BOTS[1]
