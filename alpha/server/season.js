// Chat is deliberately separate from replay, game revision and export.
const chatTTL=86400000
async function readRoom(c,game,after=0){
 if(!c.member||c.u.chat_off||!game.mine||!online(game)||!['live','done'].includes(game.phase))return []
 const rows=await c.many(`SELECT seq,sender=? mine,stamp,body FROM match_chat
  WHERE game=? AND stamp>? AND seq>? ORDER BY seq DESC LIMIT 40`,
  c.id,game.id,c.now-chatTTL,Number.isSafeInteger(after)&&after>=0?after:0)
 return rows.reverse()
}
async function pollTable(c,d){
 const result=await view(c,clean(d.id),d.rev==null?undefined:Number(d.rev))
 if(d.chat!=null&&c.member&&!c.u.chat_off){
  const room=result.unchanged?c.polled:result
  if(room)result.messages=await readRoom(c,room,Number(d.chat))
 }
 return result
}
async function chatAction(c,d){
 memberOnly(c)
 const {id,now}=c
 if(d.op==='preference'){
  ok(typeof d.off==='boolean','Invalid preference')
  await c.run('UPDATE users SET chat_off=? WHERE id=?',+d.off,id)
  return {off:d.off}
 }
 const g=await lookup(c,clean(d.id))
 ok(g&&online(g)&&seat(g,id)&&g.black&&['live','done'].includes(g.phase),'Participants only',403)
 if(d.op==='report'){
  await throttle(c,'chatReport'+id,8,3600000)
  ok(Number.isSafeInteger(d.seq),'Select a message.')
  const r=await c.run(`INSERT OR IGNORE INTO reports(id,author,body,stamp,reported,message_seq)
    SELECT ?,?,'Match chat · '||body,?,sender,seq FROM match_chat
    WHERE game=? AND seq=? AND sender<>? AND stamp>?`,uid(),id,now,g.id,d.seq,id,now-chatTTL)
  ok(r.meta.changes,'Unavailable or already reported.',409)
  return {ok:true}
 }
 ok(d.op==='send'&&!c.u.chat_off&&!c.u.silenced,'Chat unavailable',403)
 ok(typeof d.text==='string'&&d.text.length<=240,'Limit messages to 240 characters.')
 const body=clean(d.text,240).replace(/[\u200b-\u200f\ufeff]/g,'').trim()
 ok(body,'Enter a message.')
 const t=JSON.parse(g.state)
 ok(g.phase==='live'&&(!t.base||Math.min(...clock(t,now))>0),'This game has ended.',409)
 await throttle(c,'room'+id,5,10000)
 await throttle(c,'talk'+id,24)
 const [r]=await c.db.batch([
  c.stmt(`INSERT INTO match_chat(game,sender,stamp,body)
   SELECT g.id,u.id,?,? FROM games g JOIN users u ON u.id=?
   WHERE g.id=? AND g.phase='live' AND g.rev=? AND u.id IN (g.white,g.black)
    AND u.suspended=0 AND u.silenced=0 AND u.chat_off=0`,now,body,id,g.id,g.rev),
  c.stmt('DELETE FROM match_chat WHERE seq IN (SELECT seq FROM match_chat WHERE stamp<=? LIMIT 100)',now-chatTTL)
 ])
 ok(r.meta.changes,'Position changed. Please resend.',409)
 return {messages:await readRoom(c,{...g,mine:true},Number(d.after))}
}
async function manageSeason(c,op,d){
 ok(c.admin,'Owner access required',403)
 if(op==='founders'){
  const cutoff=Number(d.cutoff)
  ok(Number.isSafeInteger(cutoff)&&cutoff>0&&cutoff<=c.now&&d.confirm==='AWARD','Choose a past cutoff and confirm with AWARD.')
  const r=await c.run("UPDATE users SET founder=? WHERE founder=0 AND principal LIKE 'm%' AND created<=?",c.now,cutoff)
  return {awarded:r.meta.changes}
 }
 const a=await options(c)
 ok(d.confirm==='START '+(a.season+1),'Confirm the next season number.')
 // One serialized batch. No partial checkpoint if a queue or rated game is present.
 const [r]=await c.db.batch([
  c.stmt(`INSERT OR IGNORE INTO season_changes(number,stamp) SELECT ?,?
    WHERE NOT EXISTS(SELECT 1 FROM games WHERE phase IN ('wait','live') AND
      (mode IN ('rated','casual') OR (mode='bot' AND json_extract(state,'$.rated')=1)))`,a.season+1,c.now),
  c.stmt("INSERT INTO rating_resets SELECT id,?,rating,rated FROM users WHERE principal LIKE 'm%' AND EXISTS(SELECT 1 FROM season_changes WHERE number=? AND stamp=?)",c.now,a.season+1,c.now),
  c.stmt("UPDATE users SET rating=200,rated=0,reset_at=? WHERE id IN(SELECT player FROM rating_resets WHERE stamp=?) AND EXISTS(SELECT 1 FROM season_changes WHERE stamp=?)",c.now,c.now,c.now)
 ])
 ok(r.meta.changes,'Clear the queues and finish active rated games before resetting.',409)
 return {season:a.season+1}
}
