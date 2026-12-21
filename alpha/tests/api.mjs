import {local} from '../scripts/local.mjs'
import assert from 'node:assert/strict'
import {code,initial,key,pack,RULE,LEGACY_RULE} from '../shared/rules.js'
const {server,db,env}=local(':memory:',true)
await new Promise(r=>server.listen(0,'127.0.0.1',r))
const base='http://127.0.0.1:'+server.address().port
function actor(user){
 let cookie=user?'demo='+user:''
 return async (path,d,status=200,extra={})=>{
  const r=await fetch(base+'/api/'+path,{method:d?'POST':'GET',headers:{cookie,'content-type':'application/json','x-alyton':'1',...extra},body:d?JSON.stringify(d):undefined})
  const value=await r.json()
  if(r.headers.get('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0]
  assert.equal(r.status,status,path+' '+JSON.stringify(value).slice(0,200))
  return value
 }
}
let a=actor('a'),b=actor('b'),c=actor('c'),guest=actor()
try{
 const game={mode:'private',base:0,inc:0,color:'white'}
 let who=await guest('me',null,200,{'oai-authenticated-user-id':'fake'})
 assert(!who.member);assert.equal((await guest('me')).user.id,who.user.id)
 await guest('consent',{allow:true},403)
 await guest('create',game,403,{origin:'https://unrelated.example'})
 await guest('create',{...game,mode:'rated'},403)
 await guest('create',{...game,mode:'rated',base:300},403)
 assert(!(await a('me')).user)
 await a('register',{terms:true,name:'Lark'})
 await b('register',{terms:true,name:'lark'},409)
 await b('register',{terms:true,name:'Sparrow'})
 await c('register',{terms:true,name:'Owl'})
 await a('profile',{name:'Lark',avatar:'jade',hidden:true,bio:'Hello'})
 await b('stats?name=Lark',null,404)
 assert.equal((await actor('a')('me')).user.bio,'Hello')
 await a('friend',{name:'Sparrow'})
 await b('friend',{name:'Lark',op:'accept'})
 assert((await a('shelf')).friends[0].accepted)
 await a('admin',null,403);env.ADMIN_ACCOUNT=(await a('me')).user.id
 await a('consent',{allow:true})
 const match=await a('create',{...game,target:'Sparrow'})
 const id=match.id
 await c('game?id='+id,null,403);await c('act',{id,op:'join',rev:0},403)
 let v=await b('act',{id,op:'join',rev:0})
 await b('act',{id,op:'move',m:code('e5d3'),rev:1},403)
 await a('act',{id,op:'move',m:code('a1a9'),rev:1},422)
 for(const [i,m] of ['e5c4','c4e5','e5c4','c4e5'].entries()){
  v=await (i%2?b:a)('act',{id,op:'move',m:code(m),rev:v.rev})
  assert.equal((await actor('b')('game?id='+id)).rev,v.rev)
 }
 assert.equal(v.reason,'threefold');assert.equal(v.result,'½-½')
 await a('act',{id,op:'resign',rev:v.rev},409)
 assert.equal((await a('stats')).stats.draws,1)
 assert.equal((await a('admin/export',{})).records.length,0)
 await b('consent',{allow:true})
 let rem=await a('act',{id,op:'rematch',rev:v.rev})
 let r=await b('act',{id:rem.id,op:'join',rev:0});assert.equal(r.mine,1)
 await b('act',{id:r.id,op:'offer',rev:r.rev})
 assert.equal((await a('act',{id:r.id,op:'accept',rev:r.rev+1})).reason,'agreement')
 assert.equal((await a('admin/export',{})).records.length,1)
 await b('consent',{allow:false});await b('consent',{allow:true})
 assert.equal((await a('admin/export',{})).records.length,0)
 let x=await a('create',{...game,mode:'rated',base:180,inc:2,observe:true})
 let y=await b('create',{...game,mode:'rated',base:180,inc:2,observe:true})
 x=await a('game?id='+x.id)
 assert.equal(x.id,y.id);assert.equal(x.phase,'live');assert(x.mine!==y.mine)
 assert.equal((await c('game?id='+x.id)).mine,0)
 await c('act',{op:'resign',id:x.id,rev:x.rev},403)
 let done=await a('act',{op:'resign',id:x.id,rev:x.rev})
 assert.equal(done.phase,'done');assert.equal((await b('me')).user.rating,1516)
 await a('act',{op:'resign',id:x.id,rev:x.rev},409)
 assert.equal((await a('me')).user.rating,1484)
 // Persisted 0.4 games carry neither rights nor an extra key character.
 for(const rule of [RULE,LEGACY_RULE]){
  let table=await guest('create',{...game,mode:'local'})
  assert.equal(table.rule,RULE)
  if(rule===LEGACY_RULE){
   const pos=initial(rule)
   const data=JSON.parse(db.prepare('SELECT state FROM games WHERE id=?').get(table.id).state)
   db.prepare('UPDATE games SET state=? WHERE id=?').run(JSON.stringify({...data,rule,p:pack(pos),keys:[key(pos)]}),table.id)
  }
  const play=(m,status=200)=>guest('act',{id:table.id,op:'move',m:code(m),rev:table.rev},status)
  await play('e1g1',422)
  for(const m of 'g2g3 a8a7 h1g2 a7a6 g1h3 a6a5 f1e3 a5a4'.split(' '))table=await play(m)
  assert.equal(table.rule,rule)
  if(rule===LEGACY_RULE)await play('e1g1',422)
  else{
   table=await play('e1g1')
   assert.equal(table.events.length,9)
   assert.equal(table.events.at(-1).label,'O-O')
   assert.equal((await guest('game?id='+table.id)).events.at(-1).castle.rookTo,5)
  }
 }
 for(const [budget,name] of [[250,'Alpha'],[1000,'Beta'],[3500,'Gamma'],[8000,'Delta']]){
  let bot=await guest('create',{...game,mode:'bot',color:'black',budget})
  assert.equal(bot.players[0].name,name)
  bot=await guest('act',{id:bot.id,rev:bot.rev,op:'move',m:code('e2e4')})
  assert.equal(bot.events[0].engine.bot,name)
  bot=await guest('act',{id:bot.id,rev:bot.rev,op:'resign'})
  assert.equal((await guest('shelf')).games.find(g=>g.id===bot.id).name,name)
  const again=await guest('act',{id:bot.id,rev:bot.rev,op:'rematch'})
  assert.equal(again.budget,budget);assert.equal(again.players[1].name,name)
 }
 let t=await guest('create',{...game,mode:'local',base:10,inc:2})
 let y1=await guest('act',{id:t.id,op:'move',rev:0,m:code('e5c4')})
 assert(y1.times[0]>10000)
 db.prepare("UPDATE games SET state=json_set(state,'$.since',?) WHERE id=?").run(Date.now()-11000,t.id)
 assert.equal((await guest('game?id='+t.id)).reason,'timeout')
 let h=await a('create',{...game,mode:'casual'}),j=await b('create',{...game,mode:'casual'})
 assert.equal((await a('game?id='+h.id)).id,j.id)
 await a('act',{id:j.id,op:'resign',rev:j.rev})
 await c('report',{text:'test issue'})
 await a('admin/moderate',{name:'Owl',action:'suspend'});await c('me',null,403)
 await a('admin/moderate',{name:'Owl',action:'restore'})
 await a('admin/configure',{online:false});await c('create',game,503)
 await a('admin/configure',{online:true,rated:true});await a('admin/prune',{})
 await c('delete',{confirm:'Owl'})
 assert(!(await c('me')).user)
 console.log('Sessions, origin, registration, privacy, access, games, clocks, rejoin, replay, rating, stats, research, moderation and deletion passed.')
}finally{server.close();db.close()}
