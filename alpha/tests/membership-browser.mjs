// Quota, profile display and owner controls in isolated sessions.
import {code} from '../shared/rules.js'
import {local} from '../scripts/local.mjs'
import {createRequire} from 'node:module'
import {strict as assert} from 'node:assert'
const require=createRequire(import.meta.url),{chromium}=require('playwright')
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-gpu']})
const {server,db,env}=local(':memory:',true)
await new Promise(r=>server.listen(0,'127.0.0.1',r))
const base='http://127.0.0.1:'+server.address().port
const errors=[]
const click=(p,s)=>p.locator(s).first().click()
const act=(p,s)=>click(p,'[data-do="'+s+'"]')
const player=async(name,width)=>{
 const p=await (await browser.newContext({viewport:{width,height:width<500?844:920},hasTouch:width<500})).newPage()
 p.setDefaultTimeout(6000)
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(base+'/signin-with-chatgpt?test='+name)
 await click(p,'nav a[href="#multiplayer"]')
 await act(p,'register')
 await p.fill('#register input[name=name]',name)
 assert(!await p.isChecked('#register input[name=allow]'))
 await p.check('#register input[name=terms]')
 await click(p,'#register button.primary')
 await p.waitForSelector('[data-do=queue]')
 return p
}
const fit=async p=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),p.url())
const post=async(p,path,data)=>{
 const r=await p.context().request.post(base+'/api/'+path,{headers:{'x-alyton':'1'},data})
 assert.equal(r.status(),200,(await r.text()).slice(0,150))
 return r.json()
}
async function fixture(p){
 let g=await post(p,'create',{mode:'local',base:0,inc:0})
 for(const m of ['e2e4','e8e6','b1c3','g9h7'])g=await post(p,'act',{op:'move',id:g.id,rev:g.rev,m:code(m)})
 return (await post(p,'act',{op:'agree',id:g.id,rev:g.rev})).id
}
const shot=(p,name)=>process.env.SHOTS&&p.screenshot({path:process.env.SHOTS+'/'+name+'.jpg',quality:90})
try{
 const a=await player('AsterOne',1366),b=await player('AsterTwo',360)
 const [x,y]=[await fixture(b),await fixture(b)]
 const visit=(p,s)=>p.goto(base+'/#'+s)
 const ready=()=>b.waitForSelector('.reviewMeta:has-text("Complete")')
 const locked=()=>b.waitForSelector('.entryReview:has-text("Next review")')
 await visit(b,'review/'+x)
 await b.waitForSelector('[data-do=unlockReview]')
 assert.equal(db.prepare('SELECT count(*) n FROM review_pass').get().n,0)
 await act(b,'unlockReview')
 await ready()
 assert.equal(await b.locator('.contender.drawn strong:text("Unrated")').count(),2)
 await act(b,'reviewPick')
 const badge='.sq[data-badge] .seal'
 const square=await b.locator('.sq[data-badge]').getAttribute('data-sq')
 await act(b,'flip')
 assert.equal(await b.locator(badge).count(),1)
 assert.equal(await b.locator('.sq[data-badge]').getAttribute('data-sq'),square)
 await b.reload();await ready();await fit(b)
 await click(b,'.returnGames')
 await click(b,'[href="#review/'+y+'"]')
 await locked();await fit(b);await shot(b,'limit')
 await click(b,'.entryReview .premiumOffer')
 await b.waitForSelector('.premiumPitch:has-text("Buy Premium · Coming soon")')
 await fit(b);await act(b,'close')
 await click(b,'.entryReview [href="#play/'+y+'"]')
 await b.waitForSelector('#position .sq')
 await act(b,'first');await act(b,'next')
 await visit(b,'profile')
 await b.waitForSelector('.profile .premiumOffer')
 assert.equal(await b.locator('a[href="#admin"]').count(),0)
 env.ADMIN_ACCOUNT=db.prepare('SELECT id FROM users WHERE name=?').get('AsterOne').id
 await a.reload()
 await click(a,'a[href="#admin"]')
 await a.fill('#members input','astert')
 await click(a,'#members button')
 const target='#memberResults [data-name="AsterTwo"]'
 await a.waitForSelector(target+':text("Give Premium")')
 await a.waitForSelector('#memberResults [data-name="AsterOne"]',{state:'detached'})
 await fit(a);await shot(a,'admin')
 const toggle=async action=>{
  a.once('dialog',d=>d.accept())
  await click(a,target)
  await a.waitForSelector(target+':text("'+action+' Premium")')
 }
 await toggle('Remove')
 await a.setViewportSize({width:360,height:844});await fit(a)
 await b.reload()
 await b.waitForSelector('.profilehero .premiumBadge');await fit(b);await shot(b,'member')
 await visit(b,'games');await b.waitForSelector('.passNote:has-text("Unlimited reviews")')
 await click(b,'[href="#review/'+y+'"]');await ready()
 await toggle('Give')
 await b.reload();await locked()
 await click(b,'.entryReview .primary')
 await ready()
 await visit(b,'profile');await b.waitForSelector('.profile .premiumOffer')
 assert.deepEqual(errors,[])
 console.log('Mobile player and desktop owner passed draw display, flip, resume, free replay, quota, offer, profile, grant, second review and revoke.')
}finally{if(errors.length)console.log(errors);await browser.close();server.close();db.close()}
