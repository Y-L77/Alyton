// Development adapter. Binds exclusively to loopback. Test identities never enter the Worker artifact.
import {DatabaseSync} from 'node:sqlite'
import {createServer} from 'node:http'
import {readFileSync,readdirSync} from 'node:fs'
import worker from '../dist/server/index.js'
export function local(dbfile=':memory:',test=false){
 const db=new DatabaseSync(dbfile)
 db.exec('PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS _migrations(id TEXT PRIMARY KEY)')
 for(let n of readdirSync('drizzle').filter(n=>n.endsWith('.sql')).sort()){
  if(db.prepare('SELECT * FROM _migrations WHERE id=?').get(n))continue
  db.exec('BEGIN;'+readFileSync('drizzle/'+n,'utf8'))
  db.prepare('INSERT INTO _migrations VALUES(?)').run(n);db.exec('COMMIT')
 }
 const env={LOCAL_DEBUG:true,ADMIN_ACCOUNT:process.env.ADMIN_ACCOUNT,DB:{
  prepare(sql){
   const q=db.prepare(sql);let vals=[]
   return {bind(...v){vals=v;return this},first(){return q.get(...vals)},all(){return {results:q.all(...vals)}},run(){return {meta:q.run(...vals)}}}
  },
  batch(arr){db.exec('BEGIN');try{const results=arr.map(q=>q.run());db.exec('COMMIT');return results}catch(e){db.exec('ROLLBACK');throw e}}
 }}
 const server=createServer(async (r,res)=>{
  try{
   if(!/^127\.0\.0\.1:\d+$/.test(r.headers.host)){res.writeHead(403);return res.end()}
   const origin='http://'+r.headers.host
   const url=new URL(r.url,origin)
   if(url.origin!==origin)throw Error('invalid origin')
   if(test&&['/signin-with-chatgpt','/signout-with-chatgpt'].includes(url.pathname)){
    let who=url.pathname.startsWith('/signin')?(url.searchParams.get('test')||'local'):''
    res.writeHead(303,{Location:'/', 'set-cookie':'demo='+encodeURIComponent(who)+'; HttpOnly; SameSite=Lax; Path=/'});return res.end()
   }
   let headers=new Headers(r.headers)
   for(let h of [...headers.keys()])if(h.startsWith('oai-')||h.startsWith('cf-'))headers.delete(h)
   let identity=headers.get('cookie')?.match(/(?:^|; )demo=([^;]+)/)?.[1]
   if(test&&identity)headers.set('oai-authenticated-user-id','dev-only-'+identity)
   let req=new Request(url,{method:r.method,headers,...(r.method==='POST'?{body:r,duplex:'half'}:{})})
   let out=await worker.fetch(req,env)
   res.writeHead(out.status,Object.fromEntries(out.headers));res.end(Buffer.from(await out.arrayBuffer()))
  }catch(e){console.error(e);res.writeHead(500);res.end()}
 })
 return {db,env,server}
}
if(process.argv[1].endsWith('local.mjs')){
 const port=Number(process.env.PORT||4196)
 const {server}=local(process.env.DATABASE||'local.sqlite',true)
 server.listen(port,'127.0.0.1',()=>console.log('Local test identities only • http://127.0.0.1:'+port))
}
