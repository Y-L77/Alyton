// One-time access. Only signed events for a server-created, matched session can grant it.
const billingReady=env=>!!(env.STRIPE_SECRET_KEY&&env.STRIPE_WEBHOOK_SECRET&&/^price_[a-zA-Z0-9]+$/.test(env.STRIPE_PRICE_ID||''))
async function checkout(c,env,origin){
 ok(billingReady(env),'Checkout is unavailable.',503)
 ok(!c.u.premium,'Premium is already active.',409)
 const price=env.STRIPE_PRICE_ID
 const session=await c.one('SELECT url FROM premium_orders WHERE player=? AND price=? AND expires>? AND paid=0',c.id,price,c.now+60000)
 if(session)return {url:session.url}
 const form=new URLSearchParams({
  mode:'payment','line_items[0][price]':price,'line_items[0][quantity]':'1',
  'payment_method_types[0]':'card',client_reference_id:c.id,'metadata[alyton_price]':price,
  success_url:origin+'/?premium=return#profile',cancel_url:origin+'/#profile'
 })
 const result=await fetch('https://api.stripe.com/v1/checkout/sessions',{
  method:'POST',body:form,headers:{Authorization:'Bearer '+env.STRIPE_SECRET_KEY,
   'Idempotency-Key':'alyton-'+c.id+'-'+price+'-'+Math.floor(c.now/600000)}
 })
 ok(result.ok,'Unable to start checkout. Please try later.',502)
 const s=await result.json()
 ok(s.id&&s.url?.startsWith('https://checkout.stripe.com/')&&s.amount_total>0&&s.currency&&s.expires_at,'Invalid checkout configuration.',502)
 await c.run('INSERT OR IGNORE INTO premium_orders(session,player,price,amount,currency,url,expires) VALUES(?,?,?,?,?,?,?)',
  s.id,c.id,price,s.amount_total,s.currency,s.url,s.expires_at*1000)
 return {url:s.url}
}
async function stripeEvent(req,c,env){
 ok(billingReady(env),'Checkout is unavailable.',503)
 const parts=(req.headers.get('stripe-signature')||'').split(',').map(v=>v.trim())
 const stamp=parts.find(v=>v.startsWith('t='))?.slice(2)
 ok(/^\d+$/.test(stamp)&&Math.abs(c.now/1000-Number(stamp))<=300,'Invalid timestamp',400)
 ok(Number(req.headers.get('content-length')||0)<=131072,'Event too large',413)
 const reader=req.body?.getReader()
 ok(reader,'Missing event')
 const decoder=new TextDecoder()
 let raw='',size=0
 while(true){
  const {value,done}=await reader.read()
  if(done)break
  size+=value.byteLength
  ok(size<=131072,'Event too large',413)
  raw+=decoder.decode(value,{stream:true})
 }
 raw+=decoder.decode()
 const enc=new TextEncoder()
 const k=await crypto.subtle.importKey('raw',enc.encode(env.STRIPE_WEBHOOK_SECRET),{name:'HMAC',hash:'SHA-256'},false,['verify'])
 let valid=false
 for(const h of parts.filter(x=>/^v1=[0-9a-f]{64}$/.test(x)).slice(0,4)){
  const bytes=Uint8Array.from(h.slice(3).match(/../g),x=>parseInt(x,16))
  if(await crypto.subtle.verify('HMAC',k,bytes,enc.encode(stamp+'.'+raw))){valid=true;break}
 }
 ok(valid,'Invalid signature',400)
 let event
 try{event=JSON.parse(raw)}catch{return ok(false,'Invalid event')}
 if(event.type!=='checkout.session.completed')return {received:true}
 const s=event.data?.object
 if(s?.mode!=='payment'||s.payment_status!=='paid'||s.status!=='complete'||!s.metadata?.alyton_price)return {received:true}
 const order=await c.one('SELECT * FROM premium_orders WHERE session=?',s.id)
 if(!order||order.paid)return {received:true}
 ok(order.player===s.client_reference_id&&order.price===s.metadata.alyton_price&&
   order.amount===s.amount_total&&order.currency===s.currency&&s.livemode===env.STRIPE_SECRET_KEY.includes('_live_'),'Mismatched checkout',400)
 // A unique receipt and a single transaction make retries and concurrent events harmless.
 const marker=uid()
 await c.db.batch([
  c.stmt("UPDATE premium_orders SET paid=?,marker=?,url='' WHERE session=? AND paid=0",c.now,marker,s.id),
  c.stmt('INSERT INTO premium_events(id,player,stamp,enabled) SELECT marker,player,paid,1 FROM premium_orders WHERE session=? AND marker=?',s.id,marker),
  c.stmt('UPDATE users SET premium=1 WHERE id=? AND EXISTS(SELECT 1 FROM premium_events WHERE id=?)',order.player,marker)
 ])
 return {received:true}
}
