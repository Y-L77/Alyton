import {botProfile} from '../shared/bots.js'
function totals(rows,id){
 const out={games:0,wins:0,draws:0,losses:0,jumps:0,swaps:0,regained:0,cut:0,live:0,total:0,plies:0,repeats:0,clocks:{},days:{},longest:0}
 for(let row of rows){
  if(row.phase!=='done'||row.mode==='local')continue
  const t=JSON.parse(row.state),side=row.mode==='bot'&&t.black?-1:seat(row,id),n=t.events.length
  out.games++;out.plies+=n;out.longest=Math.max(n,out.longest)
  const result=row.result===finalScore(0)?'draws':row.result===finalScore(side)?'wins':'losses'
  out[result]++;out.repeats+=+(t.reason==='threefold')
  const tag=t.base?t.base/60+'+'+t.inc:'Untimed'
  const day=new Date(row.updated).toISOString().slice(0,10)
  out.days[day]=(out.days[day]||0)+1
  let clock=out.clocks[tag]??={games:0,wins:0};clock.games++;clock.wins+=+(result==='wins')
  for(let i=side===1?0:1;i<n;i+=2){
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
  return {id:g.id,mode:g.mode,phase:g.phase,invited:g.target===c.id,name:g.mode==='bot'?botProfile(t.budget).name:g.mode==='local'?'Pass & play':(g.white===c.id?g.k:g.w)||'Open seat',stamp:g.updated,score:g.result,reason:t.reason,n:t.events.length,base:t.base,inc:t.inc}
 })
 const friends=await c.many("SELECT u.name,u.avatar,f.accepted,f.sender=? AS sent FROM friends f JOIN users u ON u.id=CASE WHEN f.sender=? THEN f.recipient ELSE f.sender END WHERE (sender=? OR recipient=?) AND NOT u.suspended",c.id,c.id,c.id,c.id)
 return {games:rowsOut,more:rows.length>40,friends}
}
async function statistics(c,name){
 let u=name?await c.one("SELECT * FROM users WHERE name=? AND principal LIKE 'm%' AND suspended=0",name):c.u
 ok(u&&(!u.hidden||u.id===c.id),'Profile unavailable',404)
 let rows=await c.many("SELECT white,black,state,mode,result,updated,phase FROM games WHERE (white=? OR black=?) AND phase='done' AND mode<>'local' ORDER BY updated DESC LIMIT 100",u.id,u.id)
 let hist=await c.many('SELECT stamp,old,delta FROM ratings WHERE player=? ORDER BY stamp DESC LIMIT 100',u.id)
 return {profile:profile(u),stats:totals(rows,u.id),history:hist.reverse()}
}
async function administration(c,op,d){
 ok(c.admin,'Owner access required',403)
 if(op==='admin'){
  return {config:await options(c),reports:await c.many('SELECT * FROM reports ORDER BY done,stamp DESC LIMIT 40'),players:(await c.one("SELECT count(*) n FROM users WHERE principal LIKE 'm%'")).n,live:(await c.one("SELECT count(*) n FROM games WHERE phase='live'")).n,errors:(await c.one("SELECT coalesce(sum(hits),0) n FROM limits WHERE id LIKE 'error:%' AND untiltime>?",c.now)).n}
 }
 if(op==='close')await c.run('UPDATE reports SET done=1 WHERE id=?',clean(d.id))
 else if(op==='moderate'){
  const u=await c.one('SELECT * FROM users WHERE name=?',clean(d.name));ok(u&&u.id!==c.id,'Unknown player or own account')
  if(d.action==='rename')await c.run("UPDATE users SET name=?,bio='',avatar='moon' WHERE id=?",'player_'+uid().slice(0,12),u.id)
  else await c.run('UPDATE users SET suspended=? WHERE id=?',+(d.action==='suspend'),u.id)
 }else if(op==='configure'){
  const a=await options(c),value=JSON.stringify({rule:RULE,online:d.online===true,rated:d.rated===true,version:a.version+1})
  await c.db.batch([c.stmt('INSERT INTO config VALUES(?,?,?)',uid(),value,c.now),c.stmt("INSERT OR REPLACE INTO config VALUES('active',?,?)",value,c.now)])
 }else if(op==='export'){
  const rows=await c.many("SELECT g.* FROM games g JOIN users a ON g.white=a.id LEFT JOIN users b ON g.black=b.id WHERE g.consent=1 AND g.phase='done' AND a.consent>0 AND a.consent<=g.created AND (g.mode='bot' OR (b.consent>0 AND b.consent<=g.created)) AND g.mode<>'local' AND g.updated>? ORDER BY g.updated DESC LIMIT 100",c.now-7776000000)
  const salt=uid()
  return {format:'alyton-research/1',records:await Promise.all(rows.map(async g=>{
   const t=JSON.parse(g.state)
   return {rule:t.rule,start:pack(initial(t.rule)),mode:g.mode,first:await hash(salt+g.white),second:g.black?await hash(salt+g.black):null,humanBlack:t.black,seconds:t.base,increment:t.inc,events:t.events,score:g.result,reason:t.reason,plies:t.events.length,highestRepetition:Math.max(...Object.values(t.keys.reduce((a,k)=>(a[k]=(a[k]||0)+1,a),{})))}
  }))}
 }else if(op==='prune'){
  await c.db.batch([
   c.stmt('DELETE FROM limits WHERE untiltime<?',c.now),
   c.stmt('DELETE FROM reports WHERE stamp<?',c.now-7776000000),
   c.stmt("DELETE FROM games WHERE phase IN ('wait','paired','cancelled') AND updated<?",c.now-86400000),
   c.stmt("DELETE FROM games WHERE updated<? AND white IN(SELECT id FROM users WHERE principal LIKE 'g%') AND (black IS NULL OR black IN(SELECT id FROM users WHERE principal LIKE 'g%'))",c.now-2592000000),
   c.stmt("DELETE FROM users WHERE principal LIKE 'g%' AND updated<? AND NOT EXISTS(SELECT 1 FROM games WHERE (white=users.id OR black=users.id) AND phase IN ('wait','live'))",c.now-2592000000)
  ])
 }else ok(false,'Unknown command',404)
 return {ok:true}
}
async function api(req,env){
 const url=new URL(req.url),path=url.pathname.slice(5),verb=req.method
 let c={...database(env.DB),now:Date.now()}
 const answer=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff',...(c.cookie?{'Set-Cookie':c.cookie}:{})}})
 try{
  ok(verb==='GET'||verb==='POST','Unsupported method',405)
  ok(!req.headers.get('origin')||req.headers.get('origin')===url.origin,'Wrong origin',403)
  if(path==='health'){await c.one('SELECT 1 FROM users LIMIT 1');return answer({status:'ok',rule:RULE})}
  if(verb==='POST')ok(req.headers.get('x-alyton')==='1','Invalid request',403)
  if(verb==='POST'&&path==='visitor'){
   const body=await bodyOf(req)
   c.cookie='play_as_guest='+(body.guest?'1':'0')+'; Path=/; HttpOnly; SameSite=Lax; Max-Age='+(body.guest?86400:0)+(req.url.startsWith('https:')?'; Secure':'')
   return answer({ok:true})
  }
  await identify(req,env,c)
  const d=verb==='POST'?await bodyOf(req):Object.fromEntries(url.searchParams)
  if(verb==='GET'&&path==='me'){
   if(c.u&&c.now-c.u.updated>86400000)await c.run('UPDATE users SET updated=? WHERE id=?',c.now,c.id)
   return answer({canReturn:c.canReturn,member:c.member,admin:c.admin,user:c.u?{...profile(c.u),prefs:JSON.parse(c.u.prefs),consent:!!c.u.consent}:null})
  }
  if(verb==='POST'&&path==='register'){await throttle(c,c.principal,10);return answer(await edit(c,path,d))}
  ok(c.u,'Choose a handle to play',401)
  if(verb==='GET'&&path==='game')return answer(await view(c,clean(d.id),d.rev==null?undefined:Number(d.rev)))
  if(verb==='GET'&&path==='shelf')return answer(await shelf(c,Number(d.before)))
  if(verb==='GET'&&path==='stats')return answer(await statistics(c,clean(d.name)))
  if(verb==='GET'&&path==='admin')return answer(await administration(c,path,d))
  ok(verb==='POST','Unknown request',404)
  await throttle(c,c.id,path==='act'?180:100)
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
