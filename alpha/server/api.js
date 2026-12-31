import {botProfile,BOTS,LADDER,botFor} from '../shared/bots.js'
function totals(rows,id){
 const out={games:0,wins:0,draws:0,losses:0,jumps:0,swaps:0,regained:0,cut:0,live:0,total:0,plies:0,repeats:0,clocks:{},days:{},longest:0}
 for(let row of rows){
  if(row.phase!=='done'||row.mode==='local')continue
  const t=JSON.parse(row.state),side=row.mode==='bot'&&t.black?-1:seat(row,id),n=t.p.ply
  const family=row.mode==='bot'?'computer':'human'
  out[family]=(out[family]||0)+1
  const a=t.summary?.[side===1?0:1]
  if(a?.total){out.jumps+=a.jump;out.swaps+=a.swap;out.regained+=a.gain;out.cut=Math.max(out.cut,a.cut);out.live+=a.live;out.total+=a.total}
  out.games++;out.plies+=n;out.longest=Math.max(n,out.longest)
  const result=row.result===finalScore(0)?'draws':row.result===finalScore(side)?'wins':'losses'
  const split=(out.breakdown??={})[family]??={wins:0,losses:0,draws:0}
  split[result]++
  out[result]++;out.repeats+=+(t.reason==='threefold')
  const tag=t.base?t.base/60+'+'+t.inc:'Untimed'
  const day=new Date(row.updated).toISOString().slice(0,10)
  out.days[day]=(out.days[day]||0)+1
  let clock=out.clocks[tag]??={games:0,wins:0};clock.games++;clock.wins+=+(result==='wins')
  for(let i=side===1?0:1;i<t.events.length;i+=2){
   const e=t.events[i]
   out.jumps+=+e.jump;out.swaps+=+e.swap;out.regained+=e.gain;out.cut=Math.max(out.cut,e.cut);out.live+=e.live;out.total+=e.total
  }
 }
 return out
}
async function shelf(c,before){
 const rows=await c.many("SELECT g.*,a.name AS w,b.name AS k FROM games g LEFT JOIN users a ON g.white=a.id LEFT JOIN users b ON g.black=b.id WHERE (white=? OR black=? OR (target=? AND phase='wait')) AND phase IN ('wait','live','done') AND g.updated<? ORDER BY g.updated DESC LIMIT 41",c.id,c.id,c.id,before||Number.MAX_SAFE_INTEGER)
 const rowsOut=rows.slice(0,40).map(g=>{
  let t=JSON.parse(g.state)
  return {id:g.id,mode:g.mode,phase:g.phase,invited:g.target===c.id,name:g.mode==='bot'?botFor(t).name:g.mode==='local'?'Pass & play':(g.white===c.id?g.k:g.w)||'Open seat',stamp:g.updated,score:g.result,reason:t.reason,n:t.p.ply,rated:isRated(g,t),base:t.base,inc:t.inc}
 })
 const friends=await c.many("SELECT u.name,u.avatar,(u.premium AND NOT u.hidden) premium,f.accepted,f.sender=? AS sent FROM friends f JOIN users u ON u.id=CASE WHEN f.sender=? THEN f.recipient ELSE f.sender END WHERE (sender=? OR recipient=?) AND NOT u.suspended",c.id,c.id,c.id,c.id)
 return {games:rowsOut,more:rows.length>40,friends}
}
async function statistics(c,name){
 let u=name?await c.one("SELECT * FROM users WHERE name=? AND principal LIKE 'm%' AND suspended=0",name):c.u
 ok(u&&(!u.hidden||u.id===c.id),'Profile unavailable',404)
 let rows=await c.many("SELECT white,black,state,mode,result,updated,phase FROM games WHERE (white=? OR black=?) AND phase='done' AND mode<>'local' ORDER BY updated DESC LIMIT 100",u.id,u.id)
 let hist=await c.many('SELECT stamp,old,delta FROM ratings WHERE player=? ORDER BY stamp DESC LIMIT 100',u.id)
 const {id,...visible}=profile(u)
 const matches=await c.many(`SELECT g.id,g.mode,g.result,g.updated,json_extract(g.state,'$.botId') botId,json_extract(g.state,'$.budget') budget,
  json_extract(g.state,'$.reason') reason,r.delta FROM games g LEFT JOIN ratings r ON r.game=g.id AND r.player=?
  WHERE (g.white=? OR g.black=?) AND phase='done' AND (observe=1 OR ? IN (g.white,g.black)) ORDER BY updated DESC LIMIT 15`,u.id,u.id,u.id,c.id)
 const resets=await c.many('SELECT stamp,previous,games FROM rating_resets WHERE player=? ORDER BY stamp DESC LIMIT 10',u.id)
 return {profile:visible,own:c.id===id,matches,stats:totals(rows,u.id),history:hist.reverse(),resets}
}
async function standings(c,d){
 const offset=Math.max(0,Math.trunc(Number(d.offset)||0))
 const rows=await c.many(`WITH leaders AS (
  SELECT id,name,rating,rated,premium,reset_at FROM users WHERE principal LIKE 'm%' AND hidden=0 AND suspended=0 AND rated>0
  ORDER BY rating DESC,rated DESC,name LIMIT 51 OFFSET ?)
 SELECT l.name,l.premium,l.rating,l.rated,
 sum(CASE WHEN g.result='½-½' THEN 1 ELSE 0 END) draws,
 sum(CASE WHEN g.result=CASE WHEN g.mode='bot' AND json_extract(g.state,'$.black') THEN '0-1' WHEN g.white=l.id THEN '1-0' ELSE '0-1' END THEN 1 ELSE 0 END) wins
 FROM leaders l LEFT JOIN ratings r ON r.player=l.id AND r.stamp>=l.reset_at LEFT JOIN games g ON r.game=g.id
 GROUP BY l.id ORDER BY l.rating DESC,l.rated DESC,l.name COLLATE NOCASE`,offset)
 return {rows:rows.slice(0,50),more:rows.length>50,offset}
}
async function dashboard(c){
 const groups=await c.many(`SELECT CASE WHEN mode='bot' THEN 'bot' WHEN mode='local' THEN 'local' ELSE 'human' END kind,
 CASE WHEN mode='bot' THEN json_extract(state,'$.budget') END budget,
 (mode='rated' OR coalesce(json_extract(state,'$.rated'),0)) rated,
 json_extract(state,'$.botId') botId,json_extract(state,'$.policy') policy,
 count(*) n,avg(json_extract(state,'$.p.ply')) length,
 sum(result='½-½') draws,sum(result=CASE WHEN mode='bot' AND json_extract(state,'$.black') THEN '0-1' ELSE '1-0' END) wins
 FROM games WHERE phase='done' GROUP BY kind,budget,3,4,5`)
 return {
  config:await options(c),groups,
  messages:(await c.one("SELECT count(*) n FROM match_chat WHERE stamp>?",c.now-chatTTL)).n,
  founders:(await c.one("SELECT count(*) n FROM users WHERE founder>0")).n,
  reports:await c.many('SELECT r.id,r.body,r.done,r.stamp,u.name reportedName FROM reports r LEFT JOIN users u ON r.reported=u.id WHERE r.stamp>? ORDER BY r.done,r.stamp DESC LIMIT 40',c.now-7776000000),
  players:(await c.one("SELECT count(*) n FROM users WHERE principal LIKE 'm%'")).n,
  games:await c.one(`SELECT count(*) total,count(*) FILTER(WHERE phase='done') done,count(*) FILTER(WHERE phase='live') live,
   count(*) FILTER(WHERE mode IN ('casual','rated') AND phase='wait') waiting,
   count(*) FILTER(WHERE mode IN ('casual','rated') AND phase IN ('live','done')) paired,
   count(*) FILTER(WHERE json_extract(state,'$.fallback')=1) fallback,
   avg(json_extract(state,'$.p.ply')) FILTER(WHERE phase='done') length
   FROM games WHERE phase IN ('done','live','wait')`),
  moves:await c.many("SELECT CASE WHEN actor LIKE 'bot:%' THEN 'Computer' ELSE 'Player' END kind,avg(elapsed) ms,count(*) n FROM game_moves GROUP BY kind"),
  distribution:await c.many("SELECT CAST(rating/200 AS INTEGER)*200 low,count(*) n FROM users WHERE principal LIKE 'm%' GROUP BY low ORDER BY low"),
  reasons:await c.many("SELECT json_extract(state,'$.reason') reason,count(*) n FROM games WHERE phase='done' GROUP BY reason ORDER BY n DESC"),
  errors:(await c.one("SELECT coalesce(sum(hits),0) n FROM limits WHERE id LIKE 'error:%' AND untiltime>?",c.now)).n
 }
}
async function findRecords(c,d){
 const q=clean(d.query)
 const rows=await c.many(`SELECT g.id,g.mode,g.phase,g.result,g.updated,a.name host,b.name opponent,
  json_extract(state,'$.botId') botId,json_extract(state,'$.budget') budget,json_extract(state,'$.p.ply') plies,json_extract(state,'$.reason') reason
  FROM games g LEFT JOIN users a ON a.id=g.white LEFT JOIN users b ON b.id=g.black
  WHERE phase IN ('wait','live','done') AND (?='' OR g.id=? OR a.name=? OR b.name=?) ORDER BY g.updated DESC LIMIT 50`,q,q,q,q)
 const history=await c.many('SELECT stamp,old,delta FROM ratings JOIN users ON users.id=player WHERE users.name=? ORDER BY stamp DESC LIMIT 100',q)
 return {rows,history:history.reverse()}
}
// One bounded page per response, eligibility rechecked on every page. Each download
// uses a fresh namespace. The alias of a participant is stable only inside that file.
async function exportPage(c,d){
 const token=clean(d.token)||uid(),cursor=clean(d.cursor),after=Math.max(0,Math.trunc(Number(d.after)||0))
 const g=await c.one(`SELECT g.* FROM games g JOIN users a ON g.white=a.id LEFT JOIN users b ON g.black=b.id
 WHERE g.consent=1 AND g.phase='done' AND a.consent>0 AND a.consent<=g.created AND a.principal LIKE 'm%'
 AND (g.mode='bot' OR (b.consent>0 AND b.consent<=g.created AND b.principal LIKE 'm%'))
 AND g.mode<>'local' AND g.updated>? AND g.id `+(after?'>=':'>')+' ? ORDER BY g.id LIMIT 1',c.now-7776000000,cursor)
 if(!g)return {records:[],format:'alyton-research/2'}
 const t=JSON.parse(g.state),offset=g.id===cursor?after:0,events=await movePage(c,g,t,offset)
 const alias=x=>hash(c.id+':'+token+':'+x)
 const records=[{game:await alias(g.id),rule:t.rule,start:pack(initial(t.rule)),mode:g.mode,rated:isRated(g,t),
  first:await alias(g.white),second:g.black?await alias(g.black):botFor(t).name,humanBlack:g.mode==='bot'&&t.black,
  season:t.season??null,botId:g.mode==='bot'?botFor(t).id:null,policy:t.policy??null,spec:t.spec??null,ratingPolicy:t.ratingPolicy??null,fallback:!!t.fallback,
  ratings:t.seats?.map(x=>x?.rating),changes:t.changes,engine:t.engine,budget:g.mode==='bot'?t.budget:null,
  seconds:t.base,increment:t.inc,offset,events:events.map(({at,...e})=>e),score:g.result,reason:t.reason,plies:t.p.ply}]
 return {format:'alyton-research/2',records,next:{cursor:g.id,token,after:offset+events.length<t.p.ply?offset+events.length:0}}
}
async function administration(c,op,d){
 ok(c.admin,'Owner access required',403)
 if(op==='season'||op==='founders')return manageSeason(c,op,d)
 if(op==='admin')return dashboard(c)
 if(op==='players')return playerDirectory(c,d)
 if(op==='premium')return changePremium(c,d)
 if(op==='find')return findRecords(c,d)
 if(op==='export')return exportPage(c,d)
 if(op==='probe'){
  const p=initial(),b=botProfile(d.budget,d.botId)
  const {info}=await computer(p,[key(p)],b.budget,b)
  return info
 }
 if(op==='reset'){
  const u=await c.one("SELECT id FROM users WHERE principal LIKE 'm%' AND name=?",clean(d.name))
  ok(u&&d.confirm==='RESET '+d.name,'Confirm with RESET followed by the handle.')
  const [r]=await c.db.batch([
   c.stmt("INSERT INTO rating_resets SELECT id,?,rating,rated FROM users WHERE id=? AND NOT EXISTS("+occupied+")",c.now,u.id,u.id,u.id),
   c.stmt("UPDATE users SET rating=400,rated=0,reset_at=? WHERE id=? AND EXISTS(SELECT 1 FROM rating_resets WHERE player=? AND stamp=?)",c.now,u.id,u.id,c.now)
  ])
  ok(r.meta.changes,'Finish the active game or queue first.',409)
  return {ok:true}
 }
 if(op==='close')await c.run('UPDATE reports SET done=1 WHERE id=?',clean(d.id))
 else if(op==='moderate'){
  const u=await c.one('SELECT * FROM users WHERE name=?',clean(d.name));ok(u&&u.id!==c.id,'Unknown player or own account')
  if(d.action==='rename')await c.run("UPDATE users SET name=?,bio='',avatar='moon' WHERE id=?",'player_'+uid().slice(0,12),u.id)
  else if(['silence','unsilence'].includes(d.action))await c.run('UPDATE users SET silenced=? WHERE id=?',+(d.action==='silence'),u.id)
  else if(['suspend','restore'].includes(d.action))await c.run('UPDATE users SET suspended=? WHERE id=?',+(d.action==='suspend'),u.id)
  else ok(false,'Unknown moderation action')
 }else if(op==='configure'||op==='calibrate'){
  const a=await options(c)
  if(op==='calibrate'){
   ok(d.confirm==='CALIBRATE','Type CALIBRATE to confirm.')
   for(const {name} of LADDER){
    if(d[name]===undefined)continue
    const n=d[name]
    ok(Number.isSafeInteger(n)&&n>=100&&n<=4000,'Use an integer Elo from 100 to 4000.')
    a.bots[name]=n
   }
  }else{
   a.online=d.online===true;a.rated=d.rated===true
   for(const [k,min,max] of [['wait',5,90],['spread',0,4000]])if(d[k]!=null){
    ok(Number.isInteger(d[k])&&d[k]>=min&&d[k]<=max,'Invalid queue setting')
    a[k]=d[k]
   }
  }
  const value=JSON.stringify({...a,version:a.version+1})
  await c.db.batch([c.stmt('INSERT INTO config VALUES(?,?,?)',uid(),value,c.now),c.stmt("INSERT OR REPLACE INTO config VALUES('active',?,?)",value,c.now)])
 }else if(op==='prune'){
  await c.db.batch([
   c.stmt('DELETE FROM match_chat WHERE stamp<=?',c.now-chatTTL),
   c.stmt('DELETE FROM limits WHERE untiltime<?',c.now),
   c.stmt('DELETE FROM reports WHERE stamp<?',c.now-7776000000),
   c.stmt("DELETE FROM games WHERE phase IN ('wait','paired','cancelled') AND updated<?",c.now-86400000),
   c.stmt("DELETE FROM games WHERE updated<? AND white IN(SELECT id FROM users WHERE principal LIKE 'g%') AND (black IS NULL OR black IN(SELECT id FROM users WHERE principal LIKE 'g%'))",c.now-2592000000),
   c.stmt("DELETE FROM users WHERE principal LIKE 'g%' AND updated<? AND NOT EXISTS(SELECT 1 FROM games WHERE (white=users.id OR black=users.id) AND phase IN ('wait','live'))",c.now-2592000000)
  ])
 }else ok(false,'Unknown command',404)
 return {ok:true}
}
// Private launch configuration, never supplied by the client. One atomic batch
// records the previous scores and applies both changes, even with racing requests.
async function applyLaunchRatings(c,raw){
 const key='season-zero:launch-ratings'
 if(await c.one('SELECT 1 FROM config WHERE id=?',key))return
 let pair
 try{pair=JSON.parse(raw)}catch{return}
 if(!Array.isArray(pair)||pair.length!==2||pair.some(p=>!p||!/^[a-f0-9-]{36}$/.test(p.id)||
    !Number.isInteger(p.rating)||p.rating<100||p.rating>4000)||pair[0].id===pair[1].id)return
 const [a,b]=pair,nonce=uid()
 const [claim]=await c.db.batch([
  c.stmt(`INSERT OR IGNORE INTO config(id,data,changed)
   SELECT ?,json_object('token',?,'previous',json_array(a.rating,b.rating),'assigned',json_array(?,?)),?
   FROM users a,users b WHERE a.id=? AND b.id=? AND a.principal LIKE 'm%' AND b.principal LIKE 'm%'
   AND NOT EXISTS(SELECT 1 FROM season_changes)
   AND NOT EXISTS(SELECT 1 FROM games WHERE phase IN ('wait','live')
     AND (mode='rated' OR (mode='bot' AND json_extract(state,'$.rated')=1))
     AND (white IN (a.id,b.id) OR black IN (a.id,b.id)))`,key,nonce,a.rating,b.rating,c.now,a.id,b.id),
  c.stmt(`UPDATE users SET rating=CASE WHEN id=? THEN ? ELSE ? END
   WHERE id IN (?,?) AND EXISTS(SELECT 1 FROM config WHERE id=? AND json_extract(data,'$.token')=?)`,
   a.id,a.rating,b.rating,a.id,b.id,key,nonce)
 ])
 return !!claim.meta.changes
}
async function api(req,env){
 const url=new URL(req.url),path=url.pathname.slice(5),verb=req.method
 let c={...database(env.DB),now:Date.now()}
 const answer=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff',...(c.cookie?{'Set-Cookie':c.cookie}:{})}})
 try{
  ok(verb==='GET'||verb==='POST','Unsupported method',405)
  ok(!req.headers.get('origin')||req.headers.get('origin')===url.origin,'Wrong origin',403)
  if(path==='health'){await c.one('SELECT 1 FROM users LIMIT 1');return answer({status:'ok',rule:RULE})}
  if(verb==='POST'&&path==='stripe/webhook')return answer(await stripeEvent(req,c,env))
  if(verb==='POST')ok(req.headers.get('x-alyton')==='1','Invalid request',403)
  if(verb==='POST'&&path==='visitor'){
   const body=await bodyOf(req)
   c.cookie='play_as_guest='+(body.guest?'1':'0')+'; Path=/; HttpOnly; SameSite=Lax; Max-Age='+(body.guest?86400:0)+(req.url.startsWith('https:')?'; Secure':'')
   return answer({ok:true})
  }
  if(env.SEASON_ZERO_RATINGS&&['me','standings','stats','create'].includes(path))
   await applyLaunchRatings(c,env.SEASON_ZERO_RATINGS)
  await identify(req,env,c)
  const d=verb==='POST'?await bodyOf(req):Object.fromEntries(url.searchParams)
  if(verb==='GET'&&path==='me'){
   if(c.u&&c.now-c.u.updated>86400000)await c.run('UPDATE users SET updated=? WHERE id=?',c.now,c.id)
   const {bots,season,wait,spread}=await options(c)
   return answer({checkout:billingReady(env),rulesVideo:/^[a-zA-Z0-9_-]{11}$/.test(env.RULES_VIDEO_ID||'')?env.RULES_VIDEO_ID:null,bots,season,wait,spread,chatOff:!!c.u?.chat_off,silenced:!!c.u?.silenced,canReturn:c.canReturn,member:c.member,admin:c.admin,user:c.u?{...profile(c.u),prefs:JSON.parse(c.u.prefs),consent:!!c.u.consent}:null})
  }
  if(verb==='POST'&&path==='register'){await throttle(c,c.principal,10);return answer(await edit(c,path,d))}
  ok(c.u,'Choose a handle to play',401)
  if(verb==='GET'&&path==='review-worker.js')return await reviewWorker(c,d)
  if(verb==='GET'&&path==='review')return answer(await reviewState(c))
  if(verb==='GET'&&path==='standings')return answer(await standings(c,d))
  if(verb==='GET'&&path==='moves')return answer(await historyPage(c,d))
  if(verb==='GET'&&path==='game')return answer(await pollTable(c,d))
  if(verb==='GET'&&path==='shelf')return answer(await shelf(c,Number(d.before)))
  if(verb==='GET'&&path==='stats')return answer(await statistics(c,clean(d.name)))
  if(verb==='GET'&&path==='admin')return answer(await administration(c,path,d))
  ok(verb==='POST','Unknown request',404)
  await throttle(c,c.id,path==='act'?180:100)
  if(path==='checkout'){
   memberOnly(c)
   await throttle(c,'purchase'+c.id,8)
   return answer(await checkout(c,env,url.origin))
  }
  if(path==='review')return answer(await openReview(c,d))
  if(path==='chat')return answer(await chatAction(c,d))
  if(path==='create'){await throttle(c,'create'+c.id,24);return answer(await createGame(c,d))}
  if(path==='act')return answer(await changeGame(c,d))
  if(path==='report'){
   await throttle(c,'report'+c.id,3,3600000)
   let body=clean(d.text,800);ok(body.length>=5,'Add a few more details')
   await c.run('INSERT INTO reports(id,author,body,stamp) VALUES(?,?,?,?)',uid(),c.id,body,c.now);return answer({ok:true})
  }
  if(path.startsWith('admin/'))return answer(await administration(c,path.slice(6),d))
  return answer(await edit(c,path,d))
 }catch(err){
  if(!err.status){
   console.error('Alyton request failed',path.slice(0,20),err.name)
   if(env.LOCAL_DEBUG)console.error(err)
  }
  if(!err.status||path==='act'&&[409,422].includes(err.status)){
   try{await c.run("INSERT INTO limits VALUES(?,1,?) ON CONFLICT(id) DO UPDATE SET hits=hits+1",'error:'+Math.floor(c.now/3600000),c.now+86400000)}catch{}
  }
  return answer({message:err.status?err.message:'Temporary server error. Try again.'},err.status||500)
 }
}
