// Synthetic owner, loopback only. Never point at the hosted database.
import {local} from './local.mjs'
import {LADDER} from '../shared/bots.js'
import assert from 'node:assert/strict'
const {server,db,env}=local(':memory:',true)
await new Promise(r=>server.listen(0,'127.0.0.1',r))
async function post(path,body){
 const resp=await fetch('http://127.0.0.1:'+server.address().port+'/api/'+path,{
  method:'POST',headers:{'content-type':'application/json','x-alyton':'1',cookie:'demo=ProbeOwner'},body:JSON.stringify(body)})
 assert.equal(resp.status,200,path)
 return resp.json()
}
try{
 await post('register',{terms:true,name:'ProbeOwner'})
 env.ADMIN_ACCOUNT=db.prepare("SELECT id FROM users WHERE name='ProbeOwner'").get().id
 for(const bot of LADDER){
  const info=await post('admin/probe',{botId:bot.id})
  assert.equal(info.botId,bot.id)
  assert.equal(info.source,'server')
  if(info.selection==='search')assert(info.depth>0)
  const {botId,selection,plan,depth,nodes,ms}=info
  console.log(JSON.stringify({botId,selection,plan,depth,nodes,ms}))
 }
 assert.equal(db.prepare('SELECT count(*) n FROM games').get().n,0)
}finally{server.close();db.close()}
