import {local} from '../scripts/local.mjs'
import assert from 'node:assert/strict'
import {code,initial,key,legal,after,replay,pack} from '../shared/rules.js'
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
const post=(a,g,op,extra={},status=200)=>a('act',{id:g.id,rev:g.rev,op,...extra},status)
const rated={mode:'rated',controls:['60+0','300+0','180+2']}
const bot={mode:'bot',rated:true,color:'black',base:300,inc:0,budget:250}
const sleep=n=>new Promise(r=>setTimeout(r,n))
const table=id=>db.prepare("SELECT * FROM games WHERE id=?").get(id)
const state=id=>JSON.parse(table(id).state)
const many=sql=>db.prepare(sql).all()
try{
 const guest=actor(),[a,b,c,d,e,f]=['Merlin','Jay','Star','Ibis','Loon','Kite'].map(actor)
 await guest('me')
 for(const data of [bot,rated,{mode:'private',base:300,inc:0},{mode:'casual',base:300,inc:0}])await guest('create',data,403)
 await a('register',{name:'Merlin'},400)
 await a('register',{terms:true,name:'Delta'},400)
 for(const [i,p] of [a,b,c,d,e,f].entries())await p('register',{terms:true,name:['Merlin','Jay','Star','Ibis','Loon','Kite'][i]})
 const owner=(await a('me')).user
 assert.equal(owner.consent,false);env.ADMIN_ACCOUNT=owner.id
 for(const op of ['export','reset','find','calibrate','probe','configure','prune'])await b('admin/'+op,{},403)
 const q=await c('create',{...rated,controls:['1800+0']})
 const waiting=await d('create',{...rated,controls:['60+0']})
 assert.equal(q.phase,'wait')
 await post(d,waiting,'cancel')
 assert.equal(table(waiting.id).phase,'cancelled')
 const [u,v]=await Promise.all([a('create',rated),b('create',{mode:'rated',controls:['180+2','300+0','600+0']})])
 const [x,y]=await Promise.all([a('game?id='+u.id),b('game?id='+v.id)])
 assert.equal(x.id,y.id);assert.equal(x.mine,-y.mine)
 assert(['180+2','300+0'].includes(x.base+'+'+x.inc))
 assert.equal((await b('create',bot)).id,x.id)
 assert.equal(many("SELECT id FROM games WHERE phase='live'").length,1)
 assert(!JSON.stringify(x).includes(owner.id))
 await post(c,x,'move',{m:code('e2e4')},403)
 const move=await post(x.mine===1?a:b,x,'move',{m:code('e2e4'),elapsed:999999,times:[0,0],score:1})
 assert(move.times[0]>0);assert(move.events[0].elapsed<999999)
 const settled=await Promise.allSettled([post(a,move,'resign'),post(a,move,'resign')])
 assert.equal(settled.filter(r=>r.status==='fulfilled').length,1)
 assert.equal(many('SELECT * FROM ratings').length,2)
 assert.equal((await a('me')).user.rating,384)
 assert.equal((await b('me')).user.rating,416)
 const board=await b('standings')
 assert.equal(board.rows[0].name,'Jay');assert.equal(board.rows[0].wins,1)
 assert(!('id' in (await a('stats?name=Jay')).profile))
 let m=await a('create',bot)
 await post(a,m,'move',{m:code('e2e4'),info:{nodes:99}},403)
 await post(a,m,'cancel',{},400)
 await post(b,m,'think',{},403)
 await post(a,m,'agree',{},400)
 await a('delete',{confirm:'Merlin'},400)
 const reply=await post(a,m,'think',{m:999999,info:{nodes:99},result:'0-1'})
 assert(legal(initial()).includes(reply.events[0].m))
 assert.equal(reply.events[0].engine.source,'server')
 await post(a,reply,'think',{},403)
 const end=await post(a,reply,'resign')
 assert.equal(end.result,'1-0');assert.deepEqual(end.changes,[0,-13])
 await post(a,reply,'resign',{},409)
 assert.equal((await a('me')).user.rating,371)
 const results=await a('admin/find',{query:'Merlin'})
 assert.equal(results.history.length,2)
 await a('admin/reset',{name:'Merlin',confirm:'bad'},400)
 await a('admin/reset',{name:'Merlin',confirm:'RESET Merlin'})
 assert.equal((await a('me')).user.rating,400);assert.equal((await a('me')).user.rated,0)
 assert.equal((await a('stats')).history.length,2)
 const old=await b('create',{...bot,budget:1000})
 await a('admin/calibrate',{Alpha:100,Beta:500,Gamma:1000,Delta:2000,confirm:'CALIBRATE'})
 const beta=await post(b,old,'think')
 assert.equal(beta.events[0].engine.depth,2)
 assert.equal(beta.botRating,400)
 await post(b,beta,'resign')
 assert.equal((await b('me')).bots.Beta,500)
 // Three players racing to fill two seats. The last one has a single outstanding ticket.
 const race=await Promise.all([d,e,f].map(p=>p('create',rated)))
 const games=await Promise.all([d,e,f].map((p,i)=>p('game?id='+race[i].id)))
 assert.equal(new Set(games.map(g=>g.id)).size,2)
 assert.equal(games.filter(g=>g.phase==='live').length,2)
 const loser=games.findIndex(g=>g.phase==='wait')
 await post([d,e,f][loser],games[loser],'cancel')
 // Reach a long *legal* game, avoiding repetition and captures, with a test-only throttle reset.
 let long=await guest('create',{mode:'local',base:0,inc:0}),p=initial(),seed=4729,list=[]
 const seen=new Set([key(p)])
 for(let i=0;i<312;i++){
  const choices=legal(p).filter(m=>!p.b[m%81]&&!seen.has(key(after(p,m)[0])))
  assert(choices.length)
  const m=choices[(seed=seed*48271%2147483647)%choices.length]
  p=after(p,m)[0];seen.add(key(p));list.push(m)
  if(i%90===0)db.exec('DELETE FROM limits')
  long=await post(guest,long,'move',{m})
 }
 const all=[]
 while(all.length<312)all.push(...(await guest('moves?id='+long.id+'&after='+all.length)).events)
 assert.deepEqual(all.map(e=>e.m),list)
 assert.equal(key(replay(all).p),key(p))
 const bytes=db.prepare('SELECT sum(length(CAST(event AS BLOB))+length(CAST(position_key AS BLOB))+length(actor)+length(game)) n FROM game_moves WHERE game=?').get(long.id).n
 console.log('312-ply sample bytes before indexes, numeric fields and SQLite overhead:',bytes)
 assert.equal(long.events.length,128)
 assert.equal(state(long.id).events.length,0);assert.equal(state(long.id).keys.length,1)
 assert.equal(db.prepare('SELECT game FROM game_moves WHERE game=?').all(long.id).length,312)
 await a('moves?id='+long.id+'&after=0',null,403)
 await a('consent',{allow:true})
 let eligible=await a('create',bot)
 eligible=await post(a,eligible,'think')
 await post(a,eligible,'resign')
 let data=await a('admin/export',{})
 assert.equal(data.records.length,1);assert.equal(data.records[0].events.length,1)
 assert(!JSON.stringify(data.records).includes('Merlin'));assert(!JSON.stringify(data.records).includes(owner.id))
 await a('consent',{allow:false})
 assert.deepEqual((await a('admin/export',{})).records,[])
 await b('delete',{confirm:'Jay'})
 assert.equal((await a('game?id='+x.id)).players.some(s=>s.name==='Former player'),true)
 assert(!table(x.id).state.includes('Jay'))
 assert.equal(many("SELECT * FROM game_moves WHERE game='"+old.id+"'").length,0)
 const remaining=q.deadline-Date.now()
 if(remaining>0)await sleep(remaining+80)
 const fallback=await c('game?id='+q.id+'&rev=0')
 assert(fallback.fallback&&fallback.rated&&fallback.mode==='bot')
 assert(['alpha-1','beta','beta-0'].includes(fallback.botId)) // Beta was recalibrated from 400 to 500.
 assert.equal(fallback.base,1800)
 assert(fallback.started>=q.deadline)
 assert.equal((await c('game?id='+q.id)).id,fallback.id)
 for(const budget of [3500,8000]){
  const result=await a('admin/probe',{budget})
  assert(result.nodes>0&&result.depth>0);console.log(result.bot,result.depth,result.nodes,result.ms)
 }
 console.log('Beta API passed: 20s fallback, races, settled Elo, bots, authority, 312 legal plies, privacy and deletion.')
}finally{server.close();db.close()}
