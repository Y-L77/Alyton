// One durable, rolling free pass per player. Ordinary replays never claim it.
const reviewWindow=4*60*60*1000
async function reviewState(c){
 const row=await c.one('SELECT game,expires FROM review_pass WHERE player=? AND expires>?',c.id,c.now)
 return {premium:!!c.u.premium,now:c.now,until:row?.expires||0,game:row?.game||null}
}
async function reviewTarget(c,d){
 const g=await lookup(c,clean(d.id))
 ok(g&&(seat(g,c.id)||g.observe),'Private game',403)
 const t=JSON.parse(g.state)
 if(online(g)||isRated(g,t))memberOnly(c)
 ok(g.phase==='done'&&t.p.ply>0,'Finish a game with moves first.',409)
 return {g,t}
}
async function openReview(c,d){
 const {g}=await reviewTarget(c,d)
 if(!c.u.premium){
  // The write itself arbitrates competing tabs. Refreshes cannot extend a pass.
  await c.run(`INSERT INTO review_pass(player,game,expires)
   SELECT ?,id,? FROM games WHERE id=? AND phase='done' AND rev=?
    AND (white=? OR black=? OR observe=1)
    AND EXISTS(SELECT 1 FROM users WHERE id=? AND suspended=0 AND premium=0)
   ON CONFLICT(player) DO UPDATE SET game=excluded.game,expires=excluded.expires
   WHERE review_pass.expires<=?`,c.id,c.now+reviewWindow,g.id,g.rev,c.id,c.id,c.id,c.now)
 }
 const status=await reviewState(c)
 return {...status,allowed:status.premium||status.game===g.id}
}
async function reviewWorker(c,d){
 const {g,t}=await reviewTarget(c,d)
 ok(c.u.premium||(await reviewState(c)).game===g.id,'Open this review first.',403)
 const config={id:g.id,rule:t.rule,length:t.p.ply}
 return new Response('const reviewedGame='+JSON.stringify(config)+';\n'+REVIEW_SOURCE,{
  headers:{'Content-Type':'text/javascript; charset=utf-8','Cache-Control':'private, no-store',
   'X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin',
   'Content-Security-Policy':"default-src 'self'; connect-src 'self'; script-src 'self'"}})
}
// An opaque selection key binds the owner's click to the member originally listed.
const selectionKey=id=>hash('alyton/premium/'+id)
async function playerDirectory(c,d){
 ok(c.admin,'Owner access required',403)
 const query=clean(d.query,20)
 const rows=await c.many(`SELECT id,name,rating,rated,premium,hidden,suspended FROM users
  WHERE principal LIKE 'm%' AND instr(lower(name),lower(?))>0
  ORDER BY (name=?) DESC,created DESC,name LIMIT 13`,query,query)
 return {more:rows.length>12,players:await Promise.all(rows.slice(0,12).map(async({id,...u})=>
  ({...u,premium:!!u.premium,selection:await selectionKey(id)})))}
}
async function changePremium(c,d){
 ok(c.admin,'Owner access required',403)
 ok(typeof d.enabled==='boolean','Select a membership action.')
 const user=await c.one("SELECT id,name FROM users WHERE name=? AND principal LIKE 'm%'",clean(d.name))
 ok(user&&d.selection===await selectionKey(user.id),'Player changed. Search again.',409)
 const enabled=+d.enabled,event=uid()
 const [log,update]=await c.db.batch([
  c.stmt(`INSERT INTO premium_events(id,player,stamp,enabled)
   SELECT ?,id,?,? FROM users WHERE id=? AND name=? AND premium<>? AND principal LIKE 'm%'`,
   event,c.now,enabled,user.id,user.name,enabled),
  c.stmt('UPDATE users SET premium=? WHERE id=? AND EXISTS(SELECT 1 FROM premium_events WHERE id=?)',enabled,user.id,event)
 ])
 ok(log.meta.changes&&update.meta.changes,'Membership already changed. Refresh the list.',409)
 return {name:user.name,premium:d.enabled}
}
