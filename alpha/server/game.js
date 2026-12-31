import {search} from '../engine/aster.js'
import {BOTS,LADDER,botFor,botProfile,policyVersion} from '../shared/bots.js'
import {playBot} from '../engine/policy.js'
import {RULE,pack,unpack,initial,key,step,legal} from '../shared/rules.js'
const online=g=>['private','casual','rated'].includes(g.mode)
const seat=(g,id)=>g.white===id?1:g.black===id?-1:0
const meSide=s=>s===1?'white':'black'
const lookup=(c,id)=>c.one('SELECT * FROM games WHERE id=?',id)
function makeData(base,inc,black,budget){
 const p=initial()
 return {rule:RULE,p:pack(p),keys:[key(p)],events:[],base,inc,black,budget,
  times:[base*1000,base*1000],since:0,offer:0,reason:''}
}
function clock(t,now){
 let times=[...t.times]
 if(t.base&&t.since)times[t.p.s===1?0:1]-=Math.max(0,now-t.since)
 return times
}
const finalScore=s=>s===1?'1-0':s===-1?'0-1':'½-½'
async function options(c){
 const rec=await c.one("SELECT data FROM config WHERE id='active'")
 const saved=rec?JSON.parse(rec.data):{}
 const season=(await c.one("SELECT coalesce(max(number),0) n FROM season_changes")).n
 const bots=Object.fromEntries(LADDER.map(b=>[b.name,saved.bots?.[b.name]??b.rating]))
 return {online:true,rated:true,version:1,wait:20,spread:0,...saved,bots,season,rule:RULE}
}
const choose=xs=>xs[Math.floor(crypto.getRandomValues(new Uint32Array(1))[0]/4294967296*xs.length)]
const hasBotTurn=t=>t.p.s===(t.black?1:-1)
const isRated=(g,t)=>g.mode==='rated'||g.mode==='bot'&&t.rated===true
const queueLimit=t=>(t.wait??20)*1000
const occupied="SELECT id FROM games WHERE phase IN ('wait','live') AND (white=? OR black=?) AND (mode IN ('casual','rated') OR (mode='bot' AND json_extract(state,'$.rated')=1))"
function timeControl(s,rated){
 ok(typeof s==='string'&&/^\d{1,5}\+\d{1,3}$/.test(s),'Invalid clock')
 const [b,i]=s.split('+').map(Number)
 ok((b===0&&!i||b>=10&&b<=10800)&&i<=120&&(!rated||b>=60),'Check the clock. Rated games need at least one minute.')
 return b+'+'+i
}
function start(t,now,control,bot=false){
 const [base,inc]=control.split('+').map(Number)
 Object.assign(t,{base,inc,times:[base*1000,base*1000],started:now,since:bot&&t.rated&&hasBotTurn(t)?0:now,turnStart:now})
}
function snapshot(u){return {name:u.name,rating:u.rating,rated:u.rated,type:'human'}}
function setBot(t,b,config){
 t.budget=b.budget;t.botId=b.id;t.policy=policyVersion;t.spec={...b,rating:config.bots[b.name]??null}
 t.engine=b.random?'Random':'Aster 1.0'
 t.seats[t.black?0:1]={name:b.name,id:b.id,type:'bot',level:b.level,rating:t.spec.rating}
 t.botRating=t.spec.rating
 t.config=config.version
}
async function createGame(c,d,follow=null){
 const {id,now,one,run}=c
 const mode=d.mode;ok(['bot','local','private','casual','rated'].includes(mode),'Unknown game')
 const queued=['rated','casual'].includes(mode),rated=isRated({mode},d)
 if(online({mode})||rated)memberOnly(c)
 const config=await options(c)
 ok((!online({mode})||config.online)&&(!rated||config.rated),'Match creation is paused.',503)
 let controls=queued&&d.controls!==undefined?d.controls:[d.base+'+'+(d.inc===undefined?(+d.base?1:0):d.inc)]
 ok(Array.isArray(controls)&&controls.length>0&&controls.length<=10,'Choose at least one clock.')
 controls=[...new Set(controls.map(s=>timeControl(s,rated)))]
 const [base,inc]=controls[0].split('+').map(Number)
 let target=null
 if(d.target){
  memberOnly(c)
  const peer=await one('SELECT * FROM users WHERE name=? AND suspended=0',clean(d.target))
  ok(mode==='private'&&peer&&peer.id!==id&&await one('SELECT 1 FROM friends WHERE accepted AND ((sender=? AND recipient=?) OR (recipient=? AND sender=?))',id,peer.id,id,peer.id),'Choose a friend')
  target=peer.id
 }
 const black=mode!=='local'&&(d.color==='random'||queued?crypto.getRandomValues(new Uint8Array(1))[0]%2===1:d.color==='black')
 const t=makeData(base,inc,black,botProfile(d.budget).budget)
 t.rated=rated;t.season=config.season
 if(queued){t.wait=config.wait;t.spread=config.spread}
 t.seats=mode==='local'?[{name:'White',type:'local'},{name:'Black',type:'local'}]:black?[null,snapshot(c.u)]:[snapshot(c.u),null]
 if(mode==='bot'){
  const b=botProfile(d.budget)
  ok(!rated||b.rating!==null,'Delta is unrated. Choose a ladder bot.')
  setBot(t,b,config)
 }
 if(queued)t.controls=controls
 const gid=uid(),pool=queued?RULE+'/'+mode:null
 let phase=online({mode})?'wait':'live'
 if(phase==='live')start(t,now,controls[0],mode==='bot')
 const lock=rated||queued
 const guard=lock?" AND NOT EXISTS("+occupied+") AND (SELECT coalesce(max(number),0) FROM season_changes)=?":""
 const args=[gid,id,mode,pool,JSON.stringify(t),phase,now,now,target,+(!!d.observe&&online({mode})),+(!!c.u.consent&&c.member),follow,id,c.u.rating]
 if(lock)args.push(id,id,config.season)
 let change=await run("INSERT OR IGNORE INTO games(id,white,mode,pool,state,rev,phase,created,updated,target,observe,consent,follow) SELECT ?,?,?,?,?,0,?,?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM users WHERE id=? AND rating=? AND suspended=0)"+guard,...args)
 if(!change.meta.changes&&lock){
  const prev=await one(occupied,id,id)
  if(prev)return view(c,prev.id)
 }
 ok(change.meta.changes,'Another table already opened. Refresh your games.',409)
 return view(c,gid)
}
// All clocks live in one ticket. The first statement must win both reservations.
// The unique nonce makes the paired redirect conditional on this exact win.
async function match(c,g,t){
 const now=c.now
 // Both tickets must still be eligible. Try an overlapping human ticket
 // before falling back, even on the last poll. Zero spread matches all.
 let partner=await c.one(`SELECT g.* FROM games g JOIN users u ON g.white=u.id
 WHERE phase='wait' AND pool=? AND white<>? AND suspended=0
 AND g.created<=? AND g.created+1000*coalesce(json_extract(state,'$.wait'),20)>?
 AND (?=0 OR abs(u.rating-?)<=?)
 AND (coalesce(json_extract(state,'$.spread'),0)=0 OR abs(u.rating-?)<=json_extract(state,'$.spread'))
 AND EXISTS(SELECT 1 FROM json_each(g.state,'$.controls') WHERE value IN(SELECT value FROM json_each(?)))
 ORDER BY g.created,g.id LIMIT 1`,g.pool,c.id,g.created+queueLimit(t),now,t.spread||0,c.u.rating,t.spread||0,c.u.rating,JSON.stringify(t.controls))
 if(!partner){
  if(now-g.created<queueLimit(t))return
  const config=await options(c)
  if(t.rated&&!config.rated){
   await c.run("UPDATE games SET phase='cancelled',rev=rev+1 WHERE id=? AND phase='wait'",g.id)
   return
  }
  const dist=b=>Math.abs(config.bots[b.name]-c.u.rating)
  const closest=Math.min(...LADDER.map(dist))
  setBot(t,choose(LADDER.filter(b=>dist(b)===closest)),config)
  t.fallback=true
  start(t,now,choose(t.controls),true)
  await c.run("UPDATE games SET mode='bot',observe=0,phase='live',pool=NULL,rev=rev+1,state=?,updated=? WHERE id=? AND phase='wait'",JSON.stringify(t),now,g.id)
  return
 }
 const [a,b]=g.created<partner.created||g.created===partner.created&&g.id<partner.id?[g,partner]:[partner,g]
 const data=JSON.parse(a.state),other=JSON.parse(b.state)
 start(data,now,choose(data.controls.filter(s=>other.controls.includes(s))))
 const [w,k]=data.black?[b.white,a.white]:[a.white,b.white]
 data.seats=[w,k].map(id=>id===a.white?data.seats.find(Boolean):other.seats.find(Boolean))
 data.nonce=uid()
 delete data.controls
 await c.db.batch([
  c.stmt("UPDATE games SET white=?,black=?,phase='live',pool=NULL,state=?,rev=rev+1,updated=?,consent=consent*(SELECT consent FROM games WHERE id=?),observe=observe*? WHERE id=? AND phase='wait' AND EXISTS(SELECT 1 FROM games WHERE id=? AND phase='wait')",w,k,JSON.stringify(data),now,b.id,b.observe,a.id,b.id),
  c.stmt("UPDATE games SET phase='paired',pool=NULL,target=?,rev=rev+1 WHERE id=? AND phase='wait' AND EXISTS(SELECT 1 FROM games WHERE id=? AND json_extract(state,'$.nonce')=?)",a.id,b.id,a.id,data.nonce)
 ])
}
const pageSize=128
async function movePage(c,g,t,after){
 const legacy=t.events.slice(after,after+pageSize)
 const rows=legacy.length===pageSize?[]:await c.many('SELECT event FROM game_moves WHERE game=? AND ply>? AND ply<=? ORDER BY ply LIMIT ?',g.id,after,t.p.ply,pageSize-legacy.length)
 return legacy.concat(rows.map(x=>JSON.parse(x.event)))
}
async function historyPage(c,d){
 const g=await lookup(c,clean(d.id)),after=Number(d.after)
 ok(g&&(seat(g,c.id)||g.observe),'Private game',403)
 ok(Number.isSafeInteger(after)&&after>=0,'Invalid offset')
 return {events:await movePage(c,g,JSON.parse(g.state),after)}
}
async function view(c,id,rev,matched=false){
 let g=await lookup(c,id);ok(g,'Game not found',404)
 if(g.phase==='paired'){ok(g.white===c.id,'Private game',403);return view(c,g.target)}
 const mine=seat(g,c.id),t=JSON.parse(g.state)
 if(online(g)||isRated(g,t))memberOnly(c)
 if(!matched&&mine&&g.phase==='wait'&&g.pool&&t.controls){
  await match(c,g,t)
  return view(c,id,rev,true)
 }
 if(g.phase==='wait'&&!mine){
  ok(g.mode==='private'&&(!g.target||g.target===c.id),'Invitation unavailable',403)
  return {id,rule:t.rule,mode:g.mode,phase:'invite',base:t.base,inc:t.inc,observe:!!g.observe,name:(await c.one('SELECT name FROM users WHERE id=?',g.white))?.name,rev:g.rev}
 }
 ok(mine||(g.observe&&g.phase!=='wait')||g.target===c.id&&g.phase==='cancelled','Private game',403)
 if(g.phase==='live'&&t.base&&Math.min(...clock(t,c.now))<=0)return changeGame(c,{id,rev:g.rev,op:'flag'})
 if(rev===g.rev){
  c.polled={id:g.id,mode:g.mode,phase:g.phase,mine}
  return {unchanged:true,now:c.now}
 }
 let players=await c.many('SELECT id,name,avatar,rating,premium,hidden FROM users WHERE id IN (?,?)',g.white,g.black||'')
 const player=id=>{let u=players.find(t=>t.id===id);return u?{name:u.name,avatar:u.avatar,rating:u.rating,premium:!!u.premium&&(!u.hidden||u.id===c.id)}:{name:'Former player',avatar:'moon'}}
 let pair=[player(g.white),player(g.mode==='bot'?g.white:g.black)]
 if(g.phase==='wait')pair[1]={name:'Open seat',avatar:'rook'}
 if(g.mode==='local')pair=[{name:'White',avatar:'jade'},{name:'Black',avatar:'rook'}]
 if(g.mode==='bot')pair[t.black?0:1]={name:botFor(t).name,avatar:'crane',bot:true,rating:t.botRating}
 for(let i=0;i<2;i++)if(t.seats?.[i])pair[i].rating=t.seats[i].rating
 const {keys,p,finish,nonce,seats,lease,summary,...data}=t
 const offset=Math.max(0,p.ply-pageSize)
 data.events=await movePage(c,g,t,offset)
 return {id:g.id,rev:g.rev,phase:g.phase,mode:g.mode,mine:g.mode==='bot'&&t.black?-1:mine,observe:!!g.observe,players:pair,now:c.now,result:g.result,...data,rated:isRated(g,t),deadline:g.created+queueLimit(t),offset}
}
async function computer(p,keys,budget,b=botProfile(budget)){
 const rand=()=>crypto.getRandomValues(new Uint32Array(1))[0]/4294967296
 const {move,pv,...info}=await playBot(p,keys,b,rand)
 ok(move>=0&&(info.selection!=='search'||info.depth>0),'The engine could not finish an iteration. Retry.',503)
 return {move,info:{...info,source:'server'}}
}
async function calculate(c,g,t){
 // Only an authenticated participant can request this turn. No move, score,
 // clock or budget from the request enters the computation.
 const lease=uid()
 const r=await c.run("UPDATE games SET state=json_set(state,'$.lease',json_object('id',?,'until',?)) WHERE id=? AND rev=? AND phase='live' AND coalesce(json_extract(state,'$.lease.until'),0)<?",lease,c.now+20000,g.id,g.rev,c.now)
 ok(r.meta.changes,'Engine already thinking',409)
 const keys=[...t.keys]
 let pos=keys.length-1
 while(pos<t.p.ply){
  const rows=await c.many('SELECT position_key FROM game_moves WHERE game=? AND ply>? ORDER BY ply LIMIT 2048',g.id,pos)
  ok(rows.length,'Incomplete history',503)
  for(const row of rows)keys.push(row.position_key)
  pos+=rows.length
 }
 const begin=Date.now()
 const result=await computer(unpack(t.p),keys,t.budget,t.spec||botFor(t))
 return {...result,lease,elapsed:Date.now()-begin}
}
function summarize(t,event,side){
 const a=t.summary??=[{},{}],s=a[side===1?0:1]
 for(const k of ['jump','swap','gain','live','total'])s[k]=(s[k]||0)+Number(event[k])
 s.cut=Math.max(s.cut||0,event.cut)
}
async function changeGame(c,d){
 const {id,one,run,stmt}=c;let now=c.now
 let g=await lookup(c,clean(d.id));ok(g,'Game not found',404)
 const t=JSON.parse(g.state),mine=seat(g,id),side=t.p.s,op=d.op
 const rated=isRated(g,t),botTurn=g.mode==='bot'&&hasBotTurn(t)
 if(online(g)||rated)memberOnly(c)
 ok(g.rev===d.rev,'Position changed. Reloading…',409)
 if(op==='join'){
  ok(g.phase==='wait'&&g.mode==='private'&&!mine&&(!g.target||g.target===id),'Invitation unavailable',403)
  ok(now-g.created<=86400000,'Invitation expired')
  t.since=t.started=t.turnStart=now
  const host=await one('SELECT * FROM users WHERE id=? AND suspended=0',g.white)
  ok(host,'Invitation unavailable',403)
  t.seats=(t.black?[c.u,host]:[host,c.u]).map(snapshot)
  let res=await run("UPDATE games SET phase='live',white=?,black=?,state=?,rev=rev+1,updated=?,consent=consent*? WHERE id=? AND rev=? AND phase='wait'",t.black?id:g.white,t.black?g.white:id,JSON.stringify(t),now,+(!!c.u.consent&&c.member),g.id,g.rev)
  ok(res.meta.changes,'Seat already filled',409);return view(c,g.id)
 }
 ok(mine||(op==='flag'&&g.observe),'No seat at this table',403)
 if(op==='rematch'){
  ok(mine&&g.phase==='done','Game still in progress')
  if(g.mode==='bot'&&t.fallback)return createGame(c,{mode:rated?'rated':'casual',controls:t.controls||[t.base+'+'+t.inc]})
  if(!online(g))return createGame(c,{...t,mode:g.mode,rated:rated&&botFor(t).rating!=null,color:t.black?'white':'black'})
  const prev=await one('SELECT * FROM games WHERE follow=?',g.id)
  if(prev&&prev.phase!=='cancelled')return view(c,prev.id)
  const gid=uid(),peer=mine===1?g.black:g.white
  const state=makeData(t.base,t.inc,mine===1,t.budget)
  await run("INSERT OR IGNORE INTO games(id,white,mode,state,rev,phase,created,updated,target,observe,consent,follow) VALUES(?,?,'private',?,0,'wait',?,?,?,?,?,?)",gid,id,JSON.stringify(state),now,now,peer,g.observe,+!!c.u.consent,g.id)
  return view(c,(await one('SELECT id FROM games WHERE follow=?',g.id)).id)
 }
 if(op==='cancel'){
  ok(g.phase==='wait'||!online(g)&&!rated&&g.phase==='live','Resign live games')
  ok((await run("UPDATE games SET phase='cancelled',rev=rev+1,updated=?,follow=NULL WHERE id=? AND rev=?",now,g.id,g.rev)).meta.changes,'Position changed',409)
  return {cancelled:true}
 }
 ok(g.phase==='live','Game is not in progress',409)
 let calc=null,event=null,positionKey=null
 if(op==='think'){
  ok(botTurn&&rated,'No server turn due',403)
  calc=await calculate(c,g,t)
  now=c.now=Date.now()
 }else if(op==='move')ok(!(botTurn&&rated),'Only the server plays rated bots',403)
 const times=clock(t,now)
 if(calc&&t.base)times[side===1?0:1]-=calc.elapsed
 let outcome=null
 if(t.base&&Math.min(...times)<=0){outcome=finalScore(-side);t.reason='timeout'}
 else if(op==='move'||calc){
  ok(!online(g)||mine===side,'It is not your turn',403)
  let info=calc?.info
  if(botTurn&&!rated){
   const src=d.info||{},n=k=>Number.isFinite(src[k])?Math.round(Math.max(-1e9,Math.min(src[k],1e9))):0
   const b=botFor(t)
   info={version:b.random||src.selection==='uniform'?'Random':'Aster 1.0',bot:b.name,botId:b.id,budget:t.budget,policy:t.policy,source:'client',
    depth:n('depth'),score:n('score'),nodes:n('nodes'),ms:n('ms'),selection:clean(src.selection,12)}
  }
  const r=step(unpack(t.p),calc?calc.move:d.m,t.keys,info);ok(r,'Illegal move',422)
  if(!r.end){
   const seen=await one('SELECT count(*) n FROM game_moves WHERE game=? AND position_key=?',g.id,r.k)
   if(seen.n+t.keys.filter(k=>k===r.k).length>=2)r.end='threefold'
  }
  if(t.base)times[side===1?0:1]+=t.inc*1000
  event={...r.event,ply:r.q.ply,side,elapsed:calc?calc.elapsed:Math.max(0,now-(t.turnStart||t.since)),remaining:[...times],promotion:r.event.label.includes('=Q'),at:now}
  summarize(t,event,side)
  positionKey=r.k;t.p=pack(r.q)
  t.turnStart=now
  if(t.offer!==side)t.offer=0
  if(r.end){outcome=finalScore(r.end==='checkmate'?side:0);t.reason=r.end}
 }else if(op==='resign'){
  outcome=finalScore(-(online(g)?mine:g.mode==='bot'?(t.black?-1:1):side));t.reason='resignation'
 }else if(op==='offer'){
  ok(online(g)&&!t.offer,'Draw unavailable');t.offer=mine
 }else if(op==='accept'||op==='decline'){
  ok(online(g)&&t.offer===-mine,'No opposing offer')
  if(op==='accept'){outcome=finalScore(0);t.reason='agreement'}
  t.offer=0
 }else if(op==='agree'&&g.mode==='local'){outcome=finalScore(0);t.reason='agreement'}
 else ok(false,'Invalid action')
 t.times=times.map(v=>Math.max(0,v))
 if(event||t.base)t.since=g.mode==='bot'&&rated&&hasBotTurn(t)?0:now
 delete t.lease
 t.nonce=uid()
 if(outcome){t.since=0;t.finish=t.nonce}
 const batch=[],fence=" AND EXISTS(SELECT 1 FROM games WHERE id=? AND json_extract(state,'$.nonce')=?)"
 if(event){
  const actor=botTurn?'bot:'+botFor(t).id:g.mode==='local'?'local:'+side:online(g)?(side===1?g.white:g.black):g.white
  batch.push(stmt("INSERT INTO game_moves(game,ply,actor,elapsed,position_key,event) SELECT ?,?,?,?,?,? WHERE 1"+fence,g.id,t.p.ply,actor,event.elapsed,positionKey,JSON.stringify(event),g.id,t.nonce))
 }
 if(outcome&&rated){
  const human=await one('SELECT rating FROM users WHERE id=?',g.white)
  const other=g.mode==='bot'?{rating:t.botRating}:await one('SELECT rating FROM users WHERE id=?',g.black)
  const black=g.mode==='bot'&&t.black
  const score=outcome===finalScore(0)?.5:+(outcome===finalScore(black?-1:1))
  // Diminish repeated pairings. A human pair transfers only what the
  // losing player can pay above the floor, preventing floor inflation.
  const bot=g.mode==='bot'
  const repeats=await one(`SELECT count(*) n FROM ratings r JOIN games h ON r.game=h.id
    WHERE r.player=? AND r.stamp>? AND `+(bot?"h.mode='bot'":"h.mode='rated' AND (h.white=? OR h.black=?)"),
    g.white,now-86400000,...(bot?[]:[g.black,g.black]))
  const k=bot?(repeats.n<10?16:repeats.n<25?8:2):(repeats.n<4?32:8)
  const raw=Math.round(k*(score-1/(1+10**((other.rating-human.rating)/400))))
  const delta=Math.max(Math.min(0,100-human.rating),bot?raw:Math.min(raw,Math.max(0,other.rating-100)))
  t.ratingPolicy={k,prior24h:repeats.n,floor:100}
  t.changes=g.mode==='bot'?(black?[0,delta]:[delta,0]):[delta,-delta]
  for(let [user,amount] of [[g.white,delta],[g.black,-delta]]){
   if(!user)continue
   batch.push(stmt('INSERT INTO ratings(game,player,stamp,old,delta) SELECT ?,?,?,rating,? FROM users WHERE id=?'+fence,g.id,user,now,amount,user,g.id,t.nonce))
   batch.push(stmt('UPDATE users SET rating=rating+?,rated=rated+1 WHERE id=?'+fence,amount,user,g.id,t.nonce))
  }
 }
 batch.unshift(stmt("UPDATE games SET state=?,rev=rev+1,phase=?,result=?,updated=? WHERE id=? AND rev=? AND phase='live'"+(calc?" AND json_extract(state,'$.lease.id')=?":''),JSON.stringify(t),outcome?'done':'live',outcome,now,g.id,g.rev,...(calc?[calc.lease]:[])))
 const res=await c.db.batch(batch)
 ok(res[0].meta.changes,'Another action arrived first',409)
 return view(c,g.id)
}
