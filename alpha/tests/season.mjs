import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {LADDER,BOTS,botFor} from '../shared/bots.js'
import {diagram,step} from '../shared/rules.js'
import {search} from '../engine/aster.js'
import {playBot} from '../engine/policy.js'
import {analyze,classify} from '../engine/review.js'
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
 // A populated v0.5 database must survive the additive upgrade.
 const legacy=new DatabaseSync(':memory:')
 const apply=name=>legacy.exec(readFileSync('drizzle/'+name+'.sql','utf8'))
 apply('0000_alpha');apply('0001_beta')
 legacy.exec(`INSERT INTO users(id,principal,name,created,updated,consent,rating,rated) VALUES('p','m1','Test',11,12,13,1542,7);
 INSERT INTO games(id,white,mode,state,rev,phase,created,updated) VALUES('x','p','bot','{"budget":8000}',1,'done',31,32);
 INSERT INTO ratings VALUES('x','p',32,1526,16);
 INSERT INTO game_moves VALUES('x',1,'p',234,'k','{}');
 INSERT INTO reports VALUES('r','p','test',30,0);`)
 const prev=()=>['users','games','ratings','game_moves','reports'].map(t=>legacy.prepare('SELECT * FROM '+t).get())
 const before=prev();apply('0002_season')
 prev().forEach((r,i)=>{for(const k in before[i])assert.equal(r[k],before[i][k])})
 assert.equal(prev()[0].founder,0);assert.equal(legacy.prepare('PRAGMA integrity_check').get().integrity_check,'ok');legacy.close()
 assert.equal(owner.rating,200)
 assert.equal((await a('me')).season,0)
 assert.deepEqual(LADDER.map(b=>b.rating),Array.from({length:15},(_,i)=>100*(i+1)))
 assert.equal(new Set(LADDER.map(b=>b.id)).size,15)
 for(const b of BOTS)assert.equal(botFor({budget:b.budget}).id,b.id)
 assert.equal(BOTS.at(-1).rating,null)
 await a('create',{...bot,budget:8000,botId:'alpha'},400)
 const settings={wait:5,spread:50,online:true,rated:true}
 await b('admin/season',{confirm:'START 1'},403)
 await a('admin/configure',{...settings,wait:1},400)
 await a('admin/configure',settings)
 const games={...rated,observe:true}
 db.prepare("UPDATE users SET rating=1196 WHERE name='Star'").run()
 const q=await c('create',games)
 assert.equal(q.wait,5);assert.equal(q.spread,50)
 const pending=await a('create',games)
 assert.equal(pending.phase,'wait')
 await a('admin/season',{confirm:'START 1'},409)
 const pair=await b('create',{...games,controls:['180+2']})
 assert.equal(pair.id,pending.id);assert.equal(pair.mode,'rated');assert.equal(pair.inc,2)
 const id=pair.id,send=text=>({op:'send',id,text}),poll='game?id='+id+'&rev='+pair.rev+'&chat=0'
 await guest('chat',send('bad'),403)
 await c('chat',send('not a player'),403)
 await b('chat',send('x'.repeat(241)),400)
 await b('chat',send(' \u200b '),400)
 if(Date.now()%10000>9200)await sleep(850)
 const msg=(await b('chat',send('hello\u0000there <a>'))).messages[0]
 assert.equal(msg.body,'hello there <a>')
 assert.equal((await a(poll)).messages[0].mine,0)
 assert.equal((await a(poll)).unchanged,true)
 assert.deepEqual((await c(poll)).messages,[])
 assert.deepEqual((await c('game?id='+id+'&chat=0')).messages,[])
 assert.deepEqual((await a(poll+msg.seq)).messages,[])
 const report={op:'report',id,seq:msg.seq}
 await c('chat',report,403);await b('chat',report,409);await a('chat',report);await a('chat',report,409)
 assert.equal((await a('admin')).reports[0].reportedName,'Jay')
 assert(!JSON.stringify(await a('admin/export',{})).includes('hello there'))
 await a('admin/moderate',{name:'Jay',action:'silence'})
 await b('chat',send('blocked'),403)
 await a('admin/moderate',{name:'Jay',action:'unsilence'})
 await a('chat',{op:'preference',off:true})
 assert.equal((await a(poll)).messages,undefined)
 await a('chat',send('disabled'),403)
 await a('chat',{op:'preference',off:false})
 for(let i=1;i<=4;i++)await b('chat',send('line '+i))
 await b('chat',send('sixth'),429)
 db.exec('UPDATE match_chat SET stamp=stamp-86400001')
 assert.deepEqual((await a(poll)).messages,[])
 await a('admin/prune',{});assert.equal(many('SELECT * FROM match_chat').length,0)
 await a('chat',send('new'))
 const finished=await post(a,pair,'resign')
 assert.equal(finished.ratingPolicy.k,32)
 await post(a,pair,'resign',{},409)
 await a('chat',send('late'),409)
 assert.equal(many('SELECT * FROM ratings').length,2)
 // Simulate a late poll without changing the server clock.
 db.prepare('UPDATE games SET created=created-5100 WHERE id=?').run(q.id)
 let fallback=await c('game?id='+q.id)
 assert.equal(fallback.botId,'gamma-1')
 assert.equal(fallback.botRating,1200);assert.equal(fallback.spec.id,'gamma-1')
 assert(!JSON.stringify(fallback).includes('hello there'))
 await a('admin/calibrate',{'Gamma-1':1250,confirm:'CALIBRATE'})
 assert.equal((await c('game?id='+q.id)).botRating,1200)
 assert.equal((await c('me')).bots['Gamma-1'],1250)
 if(fallback.mine===1)fallback=await post(c,fallback,'move',{m:code('e2e4')})
 await post(c,fallback,'move',{m:11},403)
 await post(a,fallback,'think',{},403)
 const response=await post(c,fallback,'think',{m:11,botId:'alpha',budget:1})
 const eng=response.events.at(-1).engine
 assert.equal(eng.source,'server');assert.equal(eng.botId,'gamma-1');assert(eng.depth>0)
 assert.equal((await post(c,response,'resign')).ratingPolicy.k,16)
 // Legacy bot game without a profile ID or a policy snapshot.
 const old=await d('create',bot)
 db.prepare("UPDATE games SET state=json_remove(state,'$.policy','$.spec','$.botId','$.season') WHERE id=?").run(old.id)
 const oldReply=await post(d,old,'think')
 assert.equal(oldReply.events[0].engine.bot,'Alpha');await post(d,oldReply,'resign')
 db.exec("UPDATE users SET rating=100 WHERE name IN ('Ibis','Loon')")
 for(let i=0;i<5;i++){
  await d('create',rated)
  const x=await e('create',rated),end=await post(d,x,'resign')
  assert.deepEqual(end.changes,[0,0]);assert.equal(end.ratingPolicy.k,i===4?8:32)
 }
 assert.equal((await d('me')).user.rating,100)
 const atFloor=await d('create',bot)
 assert.deepEqual((await post(d,atFloor,'resign')).changes,[0,0])
 await a('admin/founders',{confirm:'AWARD',cutoff:Date.now()})
 const checkpoint=(await a('me')).user
 assert(checkpoint.founder);assert.equal(checkpoint.rating,184)
 const ledger=many('SELECT * FROM ratings')
 await a('admin/season',{confirm:'START 1'})
 assert.equal((await a('me')).season,1)
 const fresh=(await a('me')).user
 assert.equal(fresh.id,owner.id);assert(fresh.founder);assert(!fresh.consent)
 assert.equal(fresh.rating,200);assert.equal(fresh.rated,0)
 assert.equal(many('SELECT * FROM rating_resets').length,6)
 assert.deepEqual(many('SELECT * FROM ratings'),ledger)
 await a('admin/season',{confirm:'START 1'},400)
 await b('delete',{confirm:'Jay'})
 assert.equal(many('SELECT * FROM reports').length,0)
 assert.equal((await a('game?id='+id)).result,finished.result)
 // Repeated bot games in one day carry diminishing weight across profiles.
 for(let i=0;i<26;i++){
  if(i===20)db.exec("DELETE FROM limits WHERE id LIKE 'create%'")
  const x=await f('create',{...bot,budget:i%2?1000:250})
  const done=await post(f,x,'resign')
  assert.equal(done.ratingPolicy.k,i<10?16:i<25?8:2)
  assert((await f('me')).user.rating>=100)
 }
 const p=initial(),keys=[key(p)]
 for(const [i,m] of legal(p).entries())assert.equal((await playBot(p,keys,BOTS[0],()=>(i+.5)/legal(p).length)).move,m)
 const mid=LADDER.find(b=>b.id==='beta-1')
 assert.equal((await playBot(p,keys,mid,()=>.91)).plan,'beta')
 assert.equal((await playBot(p,keys,mid,()=>.01)).plan,'beta-1')
 const plan={maxDepth:2,ms:Infinity,q:1}
 const best=search(p,keys,plan),actual=legal(p).find(m=>m!==best.move)
 assert.notEqual(search(p,keys,{...plan,exclude:best.move}).move,best.move)
 const restricted=search(p,keys,{...plan,only:actual})
 assert.equal(restricted.move,actual)
 const row=analyze(p,keys,actual)
 if(row.depth===2)assert.equal(row.loss,best.score-restricted.score)
 assert.throws(()=>analyze(p,keys,-1))
 const w=diagram('Kb3 Ra5+ Re2 ka1 pa2 *b1'),k=[key(w)]
 const win=search(w,k,plan).move
 assert.equal(step(w,win,k).end,'checkmate')
 assert.equal(analyze(w,k,win).label,'')
 const elite={depth:3,loss:0,stable:true,distinct:true,advantage:110,gap:150,verifiedLine:true,principal:true}
 assert.equal(classify(elite),'ECSTATIC')
 for(const less of [{gap:134},{advantage:99},{distinct:false},{verifiedLine:false},{depth:2},{principal:false}])
  assert.equal(classify({...elite,...less}),'Axiom')
 assert.equal(classify({...elite,distinct:false,sacrifice:true}),'Brilliant')
 for(const [loss,label] of [[0,'Axiom'],[25,'OK'],[70,'Mistake'],[180,'Blunder']])assert.equal(classify({depth:2,stable:true,loss}),label)
 assert.equal(classify({...elite,forced:true}),'')
 console.log('Season API passed migration, matching, chat, privacy, cooldowns, ratings, season archive, legacy bot, restricted search and classification gates.')
}finally{server.close();db.close()}
