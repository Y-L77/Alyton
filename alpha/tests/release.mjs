import {local} from '../scripts/local.mjs'
import {createHmac} from 'node:crypto'
import assert from 'node:assert/strict'
import {code} from '../shared/rules.js'
import worker from '../dist/server/index.js'
const {db,env}=local(':memory:',true)
const real=globalThis.fetch
async function call(path,data,status=200,user='test',sig=''){
 const headers={'content-type':'application/json','x-alyton':'1','stripe-signature':sig}
 if(user)headers['oai-authenticated-user-id']=user
 const req=new Request('https://example.org/api/'+path,{method:data?'POST':'GET',headers,body:data?JSON.stringify(data):undefined})
 const res=await worker.fetch(req,env)
 assert.equal(res.status,status,path)
 return res.json()
}
try{
 await call('register',{terms:true,name:'Jay'})
 const me=await call('me')
 assert.equal(me.user.rating,400)
 await call('register',{terms:true,name:'Lark'},200,'second')
 const second=(await call('me',null,200,'second')).user
 const plan=[{id:me.user.id,rating:673},{id:second.id,rating:813}]
 db.prepare('UPDATE users SET rating=?,rated=? WHERE id=?').run(235,5,me.user.id)
 db.prepare('UPDATE users SET rating=?,rated=? WHERE id=?').run(173,4,second.id)
 env.SEASON_ZERO_RATINGS=JSON.stringify([plan[0],{id:crypto.randomUUID(),rating:813}])
 assert.equal((await call('me')).user.rating,235)
 const queue=await call('create',{mode:'rated',base:300,inc:1})
 env.SEASON_ZERO_RATINGS=JSON.stringify(plan)
 assert.equal((await call('me',null,200,'second')).user.rating,173)
 await call('act',{op:'cancel',id:queue.id,rev:queue.rev})
 const [mine,other]=await Promise.all([call('me'),call('me',null,200,'second')])
 assert.deepEqual([mine.user.rating,mine.user.rated,other.user.rating,other.user.rated],[673,5,813,4])
 assert.deepEqual((await call('standings')).rows.map(p=>p.rating),[813,673])
 db.prepare('UPDATE users SET rating=rating+8 WHERE id=?').run(me.user.id)
 assert.equal((await call('me')).user.rating,681)
 await call('register',{terms:true,name:'Wren'},200,'third')
 assert.equal((await call('me',null,200,'third')).user.rating,400)
 assert.equal(db.prepare('SELECT count(*) n FROM ratings').get().n,0)
 console.log('Launch ratings, game counts, active queue protection and one-time application passed.')
 assert.equal(me.checkout,false)
 await call('checkout',{},503)
 for(const mode of ['local','private','casual','rated','bot']){
  const g=await call('create',{mode,base:300,budget:1000})
  assert.equal(g.inc,1)
  if(g.phase==='wait')await call('act',{op:'cancel',id:g.id,rev:g.rev})
  else{
   const played=await call('act',{op:'move',id:g.id,rev:g.rev,m:code('e2e4')})
   const e=played.events[0]
   assert.equal(e.remaining[0]+e.elapsed,301000)
  }
 }
 assert.equal((await call('create',{mode:'local',base:0})).inc,0)
 assert.equal((await call('create',{mode:'local',base:300,inc:0})).inc,0)
 Object.assign(env,{STRIPE_SECRET_KEY:'mock',STRIPE_WEBHOOK_SECRET:'example',STRIPE_PRICE_ID:'price_ABC',RULES_VIDEO_ID:'12345678901'})
 assert.equal((await call('me')).rulesVideo,env.RULES_VIDEO_ID)
 await call('checkout',{},403,'')
 const s={id:'cs_example',url:'https://checkout.stripe.com/c/pay/test',currency:'cad',amount_total:900,expires_at:Date.now()/1000+3600,
  client_reference_id:me.user.id,metadata:{alyton_price:'price_ABC'},mode:'payment',payment_status:'paid',status:'complete',livemode:false}
 let posts=0
 globalThis.fetch=async (url,opt)=>{
  posts++
  assert.equal(url,'https://api.stripe.com/v1/checkout/sessions')
  assert.equal(opt.body.get('client_reference_id'),me.user.id)
  assert.equal(opt.body.get('line_items[0][price]'),'price_ABC')
  return Response.json(s)
 }
 assert.equal((await call('checkout',{price:'fake',id:'other'})).url,s.url)
 await call('checkout',{})
 assert.equal(posts,1)
 const event=async(obj,expected=200,offset=0)=>{
  const stamp=Math.floor(Date.now()/1000)+offset
  const data={type:'checkout.session.completed',data:{object:obj}}
  const sig=createHmac('sha256',env.STRIPE_WEBHOOK_SECRET).update(stamp+'.'+JSON.stringify(data)).digest('hex')
  return call('stripe/webhook',data,expected,'','t='+stamp+',v1='+sig)
 }
 await call('stripe/webhook',{data:{object:s}},400,'')
 await event(s,400,-420)
 await event({...s,payment_status:'unpaid'})
 await event({...s,client_reference_id:'wrong'},400)
 await event({...s,amount_total:1},400)
 assert.equal((await call('me')).user.premium,false)
 await event(s);await event(s)
 assert.equal((await call('me')).user.premium,true)
 await call('checkout',{},409)
 assert.equal(db.prepare('SELECT COUNT(*) n FROM premium_events').get().n,1)
 console.log('Release checks passed for increments, profile, checkout and signed payment delivery.')
}finally{globalThis.fetch=real;db.close()}
