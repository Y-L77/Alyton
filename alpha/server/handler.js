const MIME={html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml'}
export default {async fetch(req,env){
 let path=new URL(req.url).pathname
 if(path.startsWith('/api/'))return api(req,env)
 if(path==='/')path='/index.html'
 if(!Object.hasOwn(ASSETS,path))return new Response('Page unavailable',{status:404})
 const type=path.split('.').pop()
 return new Response(ASSETS[path],{headers:{
 'Content-Type':MIME[type]+'; charset=utf-8','Cache-Control':'no-cache',
 'Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://i.ytimg.com; connect-src 'self'; worker-src 'self'; base-uri 'none'; object-src 'none'; form-action 'self'; frame-ancestors 'self' https://chatgpt.com",
 'Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff',
 'Permissions-Policy':'camera=(), microphone=(), geolocation=()'
 }})
}}
