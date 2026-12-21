// Browser integration tests for the simplified frontend. Run npm test first.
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
const tile=(p,s)=>p.locator('#position [aria-label^="'+s+' ·"]')
async function move(p,s){await tile(p,s.slice(0,2)).click();await tile(p,s.slice(2)).click()}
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
try{
 const a=await player('AsterOne',1366),b=await player('AsterTwo',390)
 await click(a,'[data-clock="60+0"]')
 assert.equal(await a.locator('.clockGrid .chosen').count(),3)
 await fit(a);await fit(b)
 if(process.env.SHOTS){
  await a.screenshot({path:process.env.SHOTS+'/lobby.png'})
  await b.screenshot({path:process.env.SHOTS+'/mobile.png',fullPage:true})
 }
 await act(a,'queue')
 await a.waitForSelector('#countdown')
 await a.reload()
 await a.waitForSelector('#countdown')
 await act(b,'queue')
 for(const p of [a,b]){await p.waitForSelector('[data-do=resign]');await fit(p)}
 assert.equal(a.url(),b.url())
 const white=(await a.locator('#south .player b').innerText())==='AsterOne'?a:b,black=white===a?b:a
 await move(white,'e2e4')
 await black.waitForSelector('#position [aria-label^="e4 · White Pawn"]')
 await black.reload()
 await black.waitForSelector('#position [aria-label^="e4 · White Pawn"]')
 await move(black,'e8e6')
 await white.waitForSelector('#position [aria-label^="e6 · Black Pawn"]')
 await act(white,'resign');await act(white,'confirm')
 for(const p of [a,b]){
  await p.waitForSelector('.eloNote:text("Your rating")')
  await click(p,'nav a[href="#ranks"]')
  await p.waitForSelector('.ranking tbody tr')
  assert.equal(await p.locator('tbody tr').count(),2)
  await fit(p)
 }
 await click(a,'nav a[href="#multiplayer"]');await act(a,'queue')
 await a.waitForSelector('#countdown')
 await act(a,'cancel');await act(a,'confirm')
 await a.waitForSelector('[data-do=queue]')
 await click(b,'nav a[href="#play"]')
 await click(b,'[data-field=budget][data-value="250"]')
 await click(b,'[data-field=color][data-value=black]')
 await b.check('input[name=ratedBot]')
 await act(b,'start')
 await b.waitForSelector('.numbers:text("Random move")')
 await fit(b)
 await act(b,'resign');await act(b,'confirm')
 await b.waitForSelector('.eloNote:text("Your rating")')
 await act(b,'profile')
 await b.waitForSelector('.replayRow')
 await b.waitForSelector('.chart')
 await fit(b)
 env.ADMIN_ACCOUNT=db.prepare('SELECT id FROM users WHERE name=?').get('AsterOne').id
 await a.reload()
 await click(a,'a[href="#admin"]')
 await a.waitForSelector('#find')
 await a.fill('#find input','AsterOne');await click(a,'#find button')
 await a.waitForSelector('#results h3')
 await click(a,'.ops details summary')
 await act(a,'probe')
 await a.waitForSelector('#probe:text("passed")')
 assert.equal(await b.locator('a[href="#admin"]').count(),0)
 assert.deepEqual(errors,[])
 console.log('Two independent browser contexts passed registration, mobile and desktop lobby, queue, clocks, live moves, reconnect, ratings, cancellation, server bot, profiles and owner restrictions.')
}finally{await browser.close();server.close();db.close()}
