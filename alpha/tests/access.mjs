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
 const member=async name=>(await a('admin/players',{query:name})).players[0]
 const localGame=async p=>{
  let g=await p('create',{mode:'local',base:0,inc:0})
  await p('review',{id:g.id},409)
  g=await post(p,g,'move',{m:code('e2e4')})
  return post(p,g,'resign')
 }
 const moduleResponse=(user,id)=>fetch(base+'/api/review-worker.js?id='+id,{headers:{cookie:'demo='+user}})
 const x=await localGame(b),y=await localGame(b)
 assert.equal((await moduleResponse('Jay',x.id)).status,403)
 for(const url of ['/engine/review.js','/review-worker.js'])assert.equal((await fetch(base+url)).status,404)
 await c('review',{id:x.id,premium:true},403)
 const getAccess=()=>b('review')
 assert.equal((await getAccess()).until,0)
 const opened=await Promise.all([x,y].map(g=>b('review',{id:g.id,now:0,premium:true})))
 assert.equal(opened.filter(t=>t.allowed).length,1)
 const pass=await getAccess(),other=pass.game===x.id?y:x
 assert(Math.abs(pass.until-pass.now-14400000)<5000)
 assert.equal((await b('review',{id:pass.game})).until,pass.until)
 assert.equal((await b('review',{id:other.id})).allowed,false)
 assert.equal((await moduleResponse('Jay',other.id)).status,403)
 assert.equal((await moduleResponse('Star',pass.game)).status,403)
 const worker=await moduleResponse('Jay',pass.game)
 assert.equal(worker.status,200);assert.match(worker.headers.get('cache-control'),/no-store/)
 assert((await worker.text()).includes(pass.game))
 assert.equal((await b('game?id='+other.id)).events.length,1)
 const account=await member('jay')
 assert.equal(account.name,'Jay')
 assert.equal(account.premium,false)
 assert(!['id','principal','consent','mail'].some(k=>k in account))
 const grant={...account,enabled:true}
 await b('admin/players',{},403)
 await b('admin/premium',grant,403);await guest('admin/premium',grant,403)
 await a('admin/premium',{...grant,selection:'wrong'},409)
 await a('admin/premium',{...grant,name:'Star'},409)
 await a('admin/premium',{...grant,enabled:'true'},400)
 await a('admin/premium',grant)
 assert.equal((await b('me')).user.premium,true)
 assert.equal((await c('stats?name=Jay')).profile.premium,true)
 await a('admin/premium',grant,409)
 assert.equal((await b('review',{id:other.id})).allowed,true)
 assert.equal((await moduleResponse('Jay',other.id)).status,200)
 assert.equal((await getAccess()).until,pass.until)
 await a('admin/premium',{...grant,enabled:false})
 assert.equal((await moduleResponse('Jay',other.id)).status,403)
 assert.equal((await c('stats?name=Jay')).profile.premium,false)
 assert.equal(many('SELECT * FROM premium_events').length,2)
 db.exec('UPDATE review_pass SET expires=expires-14400000')
 assert.equal((await b('review',{id:other.id})).allowed,true)
 const game=await localGame(guest),second=await localGame(guest)
 assert((await guest('review',{id:game.id})).allowed)
 assert(!(await guest('review',{id:second.id})).allowed)
 await b('delete',{confirm:'Jay'})
 assert.equal(many('SELECT * FROM premium_events').length,0)
 assert.equal(many('SELECT * FROM review_pass').length,1)
 assert.equal(many('SELECT * FROM ratings').length,0)
 console.log('Review passes, concurrency, expiry, worker, guest and private access, owner-only grants, revocation, deletion and replay passed.')
}finally{server.close();db.close()}
