const uid=()=>crypto.randomUUID()
const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),v=>v.toString(16).padStart(2,'0')).join('')
const ok=(v,msg,status=400)=>{if(!v)throw Object.assign(new Error(msg),{status})}
const clean=(s,n=64)=>String(s??'').normalize('NFC').replace(/[\u0000-\u001F\u007F-\u009F\u202A-\u202E\u2066-\u2069]/g,' ').trim().slice(0,n)
const profile=u=>({premium:!!u.premium,founder:!!u.founder,id:u.id,name:u.name,avatar:u.avatar,bio:u.bio,hidden:!!u.hidden,rating:u.rating,rated:u.rated,created:u.created})
const username=s=>{ok(typeof s==='string'&&/^[A-Za-z][A-Za-z0-9_]{2,19}$/.test(s)&&!(/^(guest_|alpha$|beta$|gamma$|delta$|admin|system|deleted_|alyton$)/i.test(s)),'Choose 3–20 letters, numbers or underscores. Start with a letter.');return s}
async function bodyOf(req){
 ok(req.headers.get('content-type')?.split(';')[0]==='application/json','Use JSON',415)
 const reader=req.body?.getReader();ok(reader,'Missing request')
 const decoder=new TextDecoder();let str='',n=0
 while(true){const {value,done}=await reader.read();if(done)break;n+=value.length;ok(n<=96000,'Request too large',413);str+=decoder.decode(value,{stream:true})}
 let body;try{body=JSON.parse(str+decoder.decode())}catch{return ok(false,'Invalid JSON')}
 ok(body&&typeof body==='object'&&!Array.isArray(body),'Invalid request');return body
}
function database(db){
 const stmt=(s,...args)=>args.length?db.prepare(s).bind(...args):db.prepare(s)
 return {db,stmt,one:(...a)=>stmt(...a).first(),many:async(...a)=>(await stmt(...a).all()).results,run:(...a)=>stmt(...a).run()}
}
async function throttle(c,key,max,period=60000){
 const bucket=key+':'+Math.floor(c.now/period)
 let n=await c.one('INSERT INTO limits(id,hits,untiltime) VALUES(?,1,?) ON CONFLICT(id) DO UPDATE SET hits=hits+1 RETURNING hits',bucket,c.now+period)
 ok(n.hits<=max,'Too many requests. Please wait a moment.',429)
}
async function identify(req,env,c){
 const provider=req.headers.get('oai-authenticated-user-id')
 c.canReturn=!!provider&&/(?:^|; )play_as_guest=1(?:;|$)/.test(req.headers.get('cookie')||'')
 const hostId=c.canReturn?null:provider
 let token=req.headers.get('cookie')?.match(/(?:^|; )alyton_guest=([a-f0-9-]{73})(?:;|$)/)?.[1]
 if(!hostId&&!token){
  token=uid()+'.'+uid()
  token=token.replace('.','-')
  c.cookie='alyton_guest='+token+'; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000'+(req.url.startsWith('https:')?'; Secure':'')
 }
 c.member=!!hostId
 c.principal=(hostId?'m':'g')+await hash('alyton/account/'+(hostId||token))
 const find=()=>c.one('SELECT * FROM users WHERE principal=?',c.principal)
 let u=await find()
 if(!u&&!hostId){
  await throttle(c,'guest'+await hash(req.headers.get('cf-connecting-ip')||'dev'),100)
  const id=uid()
  await c.run('INSERT OR IGNORE INTO users(id,principal,name,created,updated,rating) VALUES(?,?,?,?,?,400)',id,c.principal,'guest_'+id.slice(0,8),c.now,c.now)
  u=await find()
 }
 ok(!u?.suspended,'This account is unavailable.',403)
 c.u=u;c.id=u?.id;c.admin=!!(hostId&&u&&env.ADMIN_ACCOUNT&&u.id===env.ADMIN_ACCOUNT)
}
const memberOnly=c=>ok(c.member&&c.u,'Sign in and choose a handle first.',403)
function preferences(v){
 const out={}
 for(const [k,options] of Object.entries({theme:['ink','cloud','sakura','night','grid'],board:['auto','jade','oak','slate','plum','mono'],pieces:['carved','print'],sound:['wood','glass','off'],links:['path','all','off'],backdrop:['scene','plain','lines'],motion:['auto','off']})){
  if(options.includes(v?.[k]))out[k]=v[k]
 }
 return out
}
const avatarOK=v=>typeof v==='string'&&(/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(v)&&v.length<55000||['moon','crane','rook','blossom','fox','jade'].includes(v))
async function edit(c,path,d){
 const {id,u,db,stmt,one,run,now}=c
 if(path==='register'){
  ok(c.member&&!u,'Sign in with a new account first.',403)
  ok(d.terms===true,'Accept the Terms and acknowledge the Privacy Notice to register.')
  let name=username(d.name)
  const result=await run('INSERT OR IGNORE INTO users(id,principal,name,created,updated,prefs,terms,consent,rating) VALUES(?,?,?,?,?,?,?,?,400)',uid(),c.principal,name,now,now,JSON.stringify(preferences(d.prefs)),now,d.allow===true?now:0)
  ok(result.meta.changes,'Handle already taken',409);return {ok:true}
 }
 if(path==='settings'){
  await run('UPDATE users SET prefs=?,updated=? WHERE id=?',JSON.stringify(preferences(d)),now,id);return {ok:true}
 }
 memberOnly(c)
 if(path==='profile'){
  const name=username(d.name)
  ok(avatarOK(d.avatar),'Choose a smaller profile image.')
  const result=await run('UPDATE OR IGNORE users SET name=?,bio=?,avatar=?,hidden=?,updated=? WHERE id=?',name,clean(d.bio,240),d.avatar,+!!d.hidden,now,id)
  ok(result.meta.changes,'Handle already taken',409);return {ok:true}
 }
 if(path==='consent'){
  const a=[stmt('UPDATE users SET consent=? WHERE id=?',d.allow===true?now:0,id)]
  if(d.allow!==true)a.push(stmt('UPDATE games SET consent=0 WHERE white=? OR black=?',id,id))
  await db.batch(a);return {ok:true}
 }
 if(path==='delete'){
  ok(d.confirm===u.name,'Type your current handle.')
  const blocked="SELECT 1 FROM games WHERE (white=? OR black=?) AND ((phase='live' AND (mode IN ('rated','private','casual') OR json_extract(state,'$.rated')=1)) OR phase='wait')"
  ok(!await one(blocked,id,id),'Cancel open challenges or queues and finish your online and rated games first.')
  const removed=await db.batch([
   stmt("DELETE FROM users WHERE id=? AND NOT EXISTS("+blocked+")",id,id,id),
   ...[
    ['DELETE FROM rating_resets WHERE player=?',id],
    ["UPDATE games SET state=json_remove(state,'$.seats') WHERE (white=? OR black=?)",id,id],
    ['DELETE FROM friends WHERE sender=? OR recipient=?',id,id],
    ['DELETE FROM reports WHERE (author=? OR reported=?)',id,id],
    ["DELETE FROM games WHERE (white=? OR black=? OR target=?) AND (phase='wait' OR mode IN ('local','bot'))",id,id,id],
    ['UPDATE games SET consent=0,observe=0 WHERE (white=? OR black=?)',id,id],
    ['DELETE FROM ratings WHERE player=?',id]
   ].map(([sql,...args])=>stmt(sql.replace(' WHERE ',' WHERE NOT EXISTS(SELECT 1 FROM users WHERE id=?) AND '),id,...args))
  ])
  ok(removed[0].meta.changes,'A game opened. Finish it before deleting.',409);return {ok:true}
 }
 if(path==='friend'){
  let peer=await one("SELECT * FROM users WHERE name=? AND principal LIKE 'm%' AND suspended=0",clean(d.name))
  ok(peer&&peer.id!==id,'No such player',404)
  if(d.op==='remove')await run('DELETE FROM friends WHERE (sender=? AND recipient=?) OR (sender=? AND recipient=?)',peer.id,id,id,peer.id)
  else if(d.op==='accept'){
   ok((await run('UPDATE friends SET accepted=1 WHERE recipient=? AND sender=?',id,peer.id)).meta.changes,'Request expired')
  }else{
   ok(!peer.hidden,'This player is private.',403)
   await run('INSERT OR IGNORE INTO friends(sender,recipient) SELECT ?,? WHERE NOT EXISTS(SELECT 1 FROM friends WHERE sender=? AND recipient=?)',id,peer.id,peer.id,id)
  }
  return {ok:true}
 }
 ok(false,'Unknown action',404)
}
