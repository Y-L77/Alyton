import {local} from '../scripts/local.mjs'
import {createRequire} from 'node:module'
import {strict as assert} from 'node:assert'
import {pathToFileURL} from 'node:url'
import {mkdirSync} from 'node:fs'
const require=createRequire(import.meta.url)
const {chromium}=require('playwright'),browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-gpu']})
const {server,db}=local(':memory:',true)
await new Promise(r=>server.listen(0,'127.0.0.1',r))
const base='http://127.0.0.1:'+server.address().port
const errs=[]
mkdirSync('../alpha-qa',{recursive:true})
async function tab(size){
 let p=await browser.newPage({viewport:{width:size,height:size>1000?924:844}})
 p.setDefaultTimeout(6000)
 p.on('pageerror',e=>{errs.push(e.message);console.log(e.message)})
 p.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,200))})
 await p.goto(base);await p.waitForSelector('.sq')
 return p
}
const screenshot=(p,file)=>p.screenshot({path:'../alpha-qa/'+file+'.png',fullPage:true})
const click=(p,sel)=>p.locator(sel).first().click()
const act=(p,k)=>click(p,'[data-do="'+k+'"]')
async function move(p,s){for(let q of [s.slice(0,2),s.slice(2)])await click(p,'[aria-label^="'+q+' ·"]')}
const wait=(p,t)=>p.getByText(t,{exact:true}).first().waitFor()
async function account(p,n){
 await p.goto(base+'/signin-with-chatgpt?test='+n)
 await p.fill('#register input',n)
 await click(p,'#register button')
 await p.waitForSelector('.modes');await p.locator('.player b').filter({hasText:n}).waitFor()
}
try{
 let a=await tab(1420),b=await tab(390)
 await screenshot(a,'home');await screenshot(b,'mobile')
 for(let p of [a,b]){
  assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
  assert.equal(await p.locator('.wires line').count(),44)
  assert.equal(await p.locator('.wires .lit').count(),0)
  await click(p,'[data-sq="0"]')
  assert.equal(await p.locator('.wires line').count(),44)
  assert(await p.locator('.wires .lit').count()>0)
  const widths=await p.evaluate(()=>['.wires line:not(.lit)','.wires line.lit'].map(s=>parseFloat(getComputedStyle(document.querySelector(s)).strokeWidth)))
  assert(widths[1]>=widths[0]*3)
  await screenshot(p,p===a?'focus':'mobile-focus')
  await click(p,'[data-sq="0"]')
  await act(p,'links');assert.equal(await p.locator('.wires line').count(),0)
  await click(p,'[data-sq="0"]');assert(await p.locator('.wires .lit').count()>0)
  await act(p,'links');assert.equal(await p.locator('.wires line').count(),0)
  await act(p,'links');await click(p,'[data-sq="0"]')
  assert.equal(await p.locator('.wires line').count(),44)
 }
 if(!process.env.LAYOUT_ONLY){
 await account(a,'Tamarind');await account(b,'Bluebird')
 await act(a,'profile');await act(a,'edit')
 await a.fill('textarea','Hi there.');await click(a,'[data-pic="fox"]');await click(a,'#edit button.primary')
 await wait(a,'Hi there.');await a.reload();await wait(a,'Hi there.');await screenshot(a,'profile')
 await act(a,'style');await click(a,'[data-k="night"]');await act(a,'close')
 await a.reload();await a.waitForSelector('[data-theme="night"]')
 await click(a,'nav a[href="#play"]');await click(a,'[data-mode="private"]');await act(a,'start')
 await wait(a,'Waiting for a friend');await b.goto(a.url());await act(b,'join');await wait(a,'Your move')
 await move(a,'e5c4');await wait(b,'Your move');await b.reload();await wait(b,'Your move')
 await move(b,'c4e5');await wait(a,'Your move');await screenshot(a,'mid')
 await move(a,'e5c4');await wait(b,'Your move');await move(b,'c4e5')
 await wait(a,'Threefold repetition · ½-½');await wait(b,'Threefold repetition · ½-½')
 await screenshot(b,'end')
 await act(a,'analyse');await act(a,'next');await act(a,'evaluate');await a.waitForSelector('.numbers')
 await screenshot(a,'study');await act(a,'reset');await move(a,'h2h4');await wait(a,'Black to move')
 await act(a,'profile');await wait(a,'Repetitions');assert.equal(await a.locator('.metrics div').nth(2).locator('b').innerText(),'1')
 await click(b,'nav a[href="#learn"]')
 for(let [i,s] of ['e2e4','e4e7','c4c3','h4a4','c6e5','e4b5','b3b4 b1a3 b4b3 a3b1 a5a2','e5c4 c4e5 e5c4 c4e5','e2a2','e1g1'].entries()){
  if(i)await click(b,'.tutorial a')
  await b.waitForSelector('.tutorial')
  for(let m of s.split(' '))await move(b,m)
  await wait(b,'Lesson complete')
 }
 await click(b,'nav a[href="#about"]');await act(b,'demo');await screenshot(b,'about')
 await click(b,'footer a[href="#credits"]');await screenshot(b,'credits')
 assert(await b.evaluate(()=>document.body.scrollWidth<=innerWidth))
 await click(a,'nav a[href="#play"]');await click(a,'[data-mode="bot"]');await click(a,'[data-value="250"]');await act(a,'start')
 await wait(a,'Your move');await move(a,'e2e4');await a.waitForSelector('.numbers');await wait(a,'Your move')
 await act(a,'resign');await act(a,'confirm');await wait(a,'Black wins')
 await click(a,'nav a[href="#games"]');await a.waitForSelector('.game')
 await click(a,'nav a[href="#play"]');await click(a,'[data-mode="local"]');await act(a,'start');await wait(a,'Pass & play')
 const opening='g2g3 d8d7 h1g2 c9e7 g1h3 b9a7 f1e3 d9d8'.split(' ')
 for(const m of opening){
  await move(a,m);await wait(a,m[1]==='1'||m[1]==='2'?'Black to move':'White to move')
 }
 await click(a,'[data-sq="4"]');await a.waitForSelector('.sq.castle')
 assert.equal(await a.locator('.sq.castle span').innerText(),'O-O')
 await screenshot(a,'castle')
 await click(a,'[data-sq="6"]');await wait(a,'Black to move')
 await a.reload();await wait(a,'Black to move')
 assert.match(await a.locator('[data-sq="6"]').getAttribute('aria-label'),/King/)
 assert.match(await a.locator('[data-sq="5"]').getAttribute('aria-label'),/Rook/)
 await act(a,'flip');await move(a,'e9c9');await wait(a,'White to move')
 await a.waitForSelector('[aria-label^="a8 · Black Pawn"].reserve')
 await wait(a,'O-O-O')
 await act(a,'agree');await act(a,'confirm');await wait(a,'Draw agreed · ½-½')
 await act(a,'analyse');await act(a,'last')
 await a.waitForSelector('[aria-label^="a8 · Black Pawn"].reserve')
 for(const rule of ['golden-0.4','golden-0.5']){
  await act(a,'import')
  await a.setInputFiles('input[name="record"]',{name:'old.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({rule,moves:opening}))})
  await a.locator('dialog[open]').waitFor({state:'hidden'})
  await act(a,'last');await click(a,'[data-sq="4"]')
  assert.equal(await a.locator('.sq.castle').count(),rule==='golden-0.5'?1:0)
  assert.equal(await a.locator('#rulesVersion').innerText(),'v'+rule.slice(-3))
 }
 await click(a,'nav a[href="#play"]')
 await click(b,'nav a[href="#play"]')
 for(const p of [a,b]){
  await click(p,'[data-mode="casual"]');await click(p,'[data-value="rated"]')
  await click(p,'[data-value="180"]')
  await p.check('input[name="observe"]')
  await act(p,'start')
 }
 await a.waitForSelector('.time');await b.waitForSelector('.time')
 const spectator=await tab(844)
 await spectator.goto(a.url());await wait(spectator,'Spectating')
 assert.equal(await spectator.locator('[data-do="resign"]').count(),0)
 await act(a,'resign');await act(a,'confirm')
 await a.getByText(/Resignation ·/).waitFor();await b.getByText(/Resignation ·/).waitFor()
 await act(b,'profile');await b.getByText('1516 Elo · provisional').waitFor()
 await act(a,'friends');await a.fill('#friend input','Bluebird');await click(a,'#friend button');await wait(a,'Sent');await act(a,'close')
 await act(b,'friends');await act(b,'acceptfriend');await wait(b,'Challenge');await act(b,'close')
 await act(b,'edit');await click(b,'dialog [data-do="privacy"]');await act(b,'consent');await wait(b,'Research enabled for future games.')
 await click(b,'a[href^="/signout"]');await wait(b,'Sign in')
 await b.goto(base+'/signin-with-chatgpt?test=Bluebird');await b.locator('.player b').filter({hasText:'Bluebird'}).waitFor()
 const temp=await tab(768)
 await temp.goto(base+'/signin-with-chatgpt?test=Another')
 await act(temp,'visit');await temp.waitForSelector('.modes');await act(temp,'return');await temp.waitForSelector('#register')
 console.log('Browser journeys passed')
 }
 assert.deepEqual(errs,[])
}finally{await browser.close();server.close();db.close()}
