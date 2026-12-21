// Score the board at the replay cursor. A promotion adds material without a capture.
export const values={1:1,2:2,3:3,4:5,5:5,7:3}
export function material(record,index){
 const captured={1:{},'-1':{}}
 for(let i=0;i<index;i++){
  const {cap}=record.events[i]
  if(!cap)continue
  const pile=captured[record.positions[i].s]
  pile[cap]=(pile[cap]||0)+1
 }
 const balance=record.positions[index].b.reduce((n,x)=>n+Math.sign(x)*(values[Math.abs(x)]||0),0)
 return {captured,balance}
}
