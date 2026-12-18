import {botProfile} from '../shared/bots.js'
import {RULE,pack,unpack,initial,key,step} from '../shared/rules.js'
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
 return rec?{...JSON.parse(rec.data),rule:RULE}:{online:true,rated:true,version:1,rule:RULE}
}
async function createGame(c,d,follow=null){
 const {id,now,one,run}=c
 const mode=d.mode;ok(['bot','local','private','casual','rated'].includes(mode),'Unknown game')
 const queued=['rated','casual'].includes(mode)
 if(online({mode})){
  let config=await options(c)
  ok(config.online&&(mode!=='rated'||config.rated),'Match creation is paused.',503)
 }
 const base=Number(d.base),inc=Number(d.inc)
 ok(Number.isInteger(base)&&(base===0||base>=10&&base<=10800)&&Number.isInteger(inc)&&inc>=0&&inc<=120&&(base||!inc),'Invalid clock')
 if(mode==='rated'){memberOnly(c);ok(base>=60,'Rated games need at least one minute.')}
 let target=null
 if(d.target){
  memberOnly(c)
  const peer=await one('SELECT * FROM users WHERE name=? AND suspended=0',clean(d.target))
  ok(mode==='private'&&peer&&peer.id!==id&&await one('SELECT 1 FROM friends WHERE accepted AND ((sender=? AND recipient=?) OR (recipient=? AND sender=?))',id,peer.id,id,peer.id),'Choose a friend')
  target=peer.id
 }
 const black=mode!=='local'&&(d.color==='random'||queued?crypto.getRandomValues(new Uint8Array(1))[0]%2===1:d.color==='black')
 const t=makeData(base,inc,black,botProfile(d.budget).budget)
 const gid=uid(),pool=queued?[RULE,mode,base,inc].join('/'):null
 let phase=online({mode})?'wait':'live'
 if(phase==='live')t.since=now
 const prev=await one("SELECT id FROM games WHERE (white=? OR black=?) AND phase IN ('wait','live') AND mode IN ('rated','casual','private') AND (phase='live' OR updated>?) AND mode=? LIMIT 1",id,id,now-1800000,mode)
 if(prev&&queued)return view(c,prev.id)
 const guard=queued?" AND NOT EXISTS(SELECT 1 FROM games WHERE mode=? AND (white=? OR black=?) AND (phase='live' OR (phase='wait' AND updated>?)))":""
 const args=[gid,id,mode,pool,JSON.stringify(t),phase,now,now,target,+(!!d.observe&&online({mode})),+(!!c.u.consent&&c.member),follow]
 if(queued)args.push(mode,id,id,now-1800000)
 let change=await run("INSERT OR IGNORE INTO games(id,white,mode,pool,state,rev,phase,created,updated,target,observe,consent,follow) SELECT ?,?,?,?,?,0,?,?,?,?,?,?,? WHERE 1"+guard,...args)
 ok(change.meta.changes,'Another table already opened. Refresh your games.',409)
 if(queued)return match(c,await lookup(c,gid))
 return view(c,gid)
}
// Atomically reserve the two oldest compatible seats. Only the older record becomes live.
async function match(c,g){
 let partner=await c.one("SELECT * FROM games WHERE pool=? AND phase='wait' AND white<>? AND updated>? ORDER BY created,id LIMIT 1",g.pool,c.id,c.now-30000)
 if(partner){
  const [a,b]=g.created<partner.created||g.created===partner.created&&g.id<partner.id?[g,partner]:[partner,g]
  let t=JSON.parse(a.state);t.since=c.now
  let [w,k]=t.black?[b.white,a.white]:[a.white,b.white]
  await c.db.batch([
   c.stmt("UPDATE games SET white=?,black=?,phase='live',state=?,rev=rev+1,updated=?,consent=consent*?,observe=observe*? WHERE id=? AND phase='wait' AND EXISTS(SELECT 1 FROM games WHERE id=? AND phase='wait')",w,k,JSON.stringify(t),c.now,b.consent,b.observe,a.id,b.id),
   c.stmt("UPDATE games SET phase='paired',target=? WHERE id=? AND phase='wait' AND EXISTS(SELECT 1 FROM games WHERE id=? AND phase='live' AND white=? AND black=?)",a.id,b.id,a.id,w,k)
  ])
 }
 return view(c,g.id)
}
async function view(c,id,rev){
 let g=await lookup(c,id);ok(g,'Game not found',404)
 if(g.phase==='paired'){ok(g.white===c.id,'Private game',403);return view(c,g.target)}
 const mine=seat(g,c.id),t=JSON.parse(g.state)
 if(g.phase==='wait'&&!mine){
  ok(g.mode==='private'&&(!g.target||g.target===c.id),'Invitation unavailable',403)
  return {id,rule:t.rule,mode:g.mode,phase:'invite',base:t.base,inc:t.inc,observe:!!g.observe,name:(await c.one('SELECT name FROM users WHERE id=?',g.white))?.name,rev:g.rev}
 }
 ok(mine||(g.observe&&g.phase!=='wait')||g.target===c.id&&g.phase==='cancelled','Private game',403)
 if(g.phase==='live'&&t.base&&Math.min(...clock(t,c.now))<=0)return changeGame(c,{id,rev:g.rev,op:'flag'})
 if(g.phase==='wait'&&g.pool&&mine&&rev!==undefined){
  if(c.now-g.updated>9000)await c.run("UPDATE games SET updated=? WHERE id=? AND phase='wait'",c.now,id)
  if((await c.one("SELECT id FROM games WHERE pool=? AND phase='wait' AND white<>? AND updated>? LIMIT 1",g.pool,c.id,c.now-30000)))return match(c,g)
 }
 if(rev===g.rev)return {unchanged:true,now:c.now}
 let players=await c.many('SELECT id,name,avatar,rating FROM users WHERE id IN (?,?)',g.white,g.black||'')
 const player=id=>{let u=players.find(t=>t.id===id);return u?{name:u.name,avatar:u.avatar,rating:u.rating}:{name:'Former player',avatar:'moon'}}
 let pair=[player(g.white),player(g.black)]
 if(g.mode==='local')pair=[{name:'White',avatar:'jade'},{name:'Black',avatar:'rook'}]
 if(g.mode==='bot')pair[t.black?0:1]={name:botProfile(t.budget).name,avatar:'crane'}
 const {keys,p,finish,...data}=t
 return {id:g.id,rev:g.rev,phase:g.phase,mode:g.mode,mine:g.mode==='bot'&&t.black?-1:mine,observe:!!g.observe,players:pair,now:c.now,result:g.result,...data}
}
async function changeGame(c,d){
 const {id,now,one,run,stmt}=c
 let g=await lookup(c,clean(d.id));ok(g,'Game not found',404)
 const t=JSON.parse(g.state),mine=seat(g,id),side=t.p.s,op=d.op
 ok(g.rev===d.rev,'Position changed. Reloading…',409)
 if(op==='join'){
  ok(g.phase==='wait'&&g.mode==='private'&&!mine&&(!g.target||g.target===id),'Invitation unavailable',403)
  ok(now-g.created<=86400000,'Invitation expired')
  t.since=now
  let res=await run("UPDATE games SET phase='live',white=?,black=?,state=?,rev=rev+1,updated=?,consent=consent*? WHERE id=? AND rev=? AND phase='wait'",t.black?id:g.white,t.black?g.white:id,JSON.stringify(t),now,+(!!c.u.consent&&c.member),g.id,g.rev)
  ok(res.meta.changes,'Seat already filled',409);return view(c,g.id)
 }
 ok(mine||(op==='flag'&&g.observe),'No seat at this table',403)
 if(op==='rematch'){
  ok(mine&&g.phase==='done','Game still in progress')
  if(!online(g))return createGame(c,{...t,mode:g.mode,color:t.black?'white':'black'})
  const prev=await one('SELECT * FROM games WHERE follow=?',g.id)
  if(prev&&prev.phase!=='cancelled')return view(c,prev.id)
  const gid=uid(),peer=mine===1?g.black:g.white
  const state=makeData(t.base,t.inc,mine===1,t.budget)
  await run("INSERT OR IGNORE INTO games(id,white,mode,state,rev,phase,created,updated,target,observe,consent,follow) VALUES(?,?,'private',?,0,'wait',?,?,?,?,?,?)",gid,id,JSON.stringify(state),now,now,peer,g.observe,+!!c.u.consent,g.id)
  return view(c,(await one('SELECT id FROM games WHERE follow=?',g.id)).id)
 }
 if(op==='cancel'){
  ok(g.phase==='wait'||!online(g)&&g.phase==='live','Resign live games')
  ok((await run("UPDATE games SET phase='cancelled',rev=rev+1,updated=?,follow=NULL WHERE id=? AND rev=?",now,g.id,g.rev)).meta.changes,'Position changed',409)
  return {cancelled:true}
 }
 ok(g.phase==='live','Game is not in progress',409)
 const times=clock(t,now)
 let outcome=null
 if(t.base&&Math.min(...times)<=0){outcome=finalScore(-side);t.reason='timeout'}
 else if(op==='move'){
  ok(!online(g)||mine===side,'It is not your turn',403)
  let info
  if(g.mode==='bot'&&side===(t.black?1:-1)){
   const src=d.info||{},n=k=>Number.isFinite(src[k])?Math.round(Math.max(-1e9,Math.min(src[k],1e9))):0
   info=botProfile(t.budget).random?{version:'Random',bot:botProfile(t.budget).name,budget:t.budget,source:'client'}:
    {version:'Aster 1.0',bot:botProfile(t.budget).name,budget:t.budget,depth:n('depth'),score:n('score'),nodes:n('nodes'),ms:n('ms'),source:'client'}
  }
  const r=step(unpack(t.p),d.m,t.keys,info);ok(r,'Illegal move',422)
  t.p=pack(r.q);t.keys.push(r.k);t.events.push({...r.event,elapsed:Math.max(0,now-t.since)})
  if(t.base)times[side===1?0:1]+=t.inc*1000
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
 t.times=times.map(v=>Math.max(0,v));if(op==='move'||t.base)t.since=now
 if(outcome){t.since=0;t.finish=uid()}
 const batch=[stmt('UPDATE games SET state=?,rev=rev+1,phase=?,result=?,updated=? WHERE id=? AND rev=?',JSON.stringify(t),outcome?'done':'live',outcome,now,g.id,g.rev)]
 if(outcome&&g.mode==='rated'){
  const w=await one('SELECT rating FROM users WHERE id=?',g.white),b=await one('SELECT rating FROM users WHERE id=?',g.black)
  const delta=Math.round(32*((outcome==='1-0'?1:outcome==='0-1'?0:.5)-1/(1+10**((b.rating-w.rating)/400))))
  for(let [user,amount] of [[g.white,delta],[g.black,-delta]]){
   const fence=" AND EXISTS(SELECT 1 FROM games WHERE id=? AND json_extract(state,'$.finish')=?)"
   batch.push(stmt('INSERT INTO ratings(game,player,stamp,old,delta) SELECT ?,?,?,rating,? FROM users WHERE id=?'+fence,g.id,user,now,amount,user,g.id,t.finish))
   batch.push(stmt('UPDATE users SET rating=rating+?,rated=rated+1 WHERE id=?'+fence,amount,user,g.id,t.finish))
  }
 }
 const res=await c.db.batch(batch)
 ok(res[0].meta.changes,'Another action arrived first',409)
 return view(c,g.id)
}
