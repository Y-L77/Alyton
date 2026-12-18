// Browser integration tests for the simplified frontend. Run npm test first.
import {local} from '../scripts/local.mjs'
import {createRequire} from 'node:module'
import {strict as assert} from 'node:assert'
const require=createRequire(import.meta.url),{chromium}=require('playwright')
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-gpu']})
const {server,db}=local(':memory:',true)
await new Promise(r=>server.listen(0,'127.0.0.1',r))
const base='http://127.0.0.1:'+server.address().port
const errors=[]
const click=(p,s)=>p.locator(s).first().click()
const act=(p,s)=>click(p,'[data-do="'+s+'"]')
const tile=(p,s)=>p.locator('#position [aria-label^="'+s+' ·"]')
async function move(p,s){await tile(p,s.slice(0,2)).click();await tile(p,s.slice(2)).click()}
try{
 for(const width of [1420,390]){
  const p=await browser.newPage({viewport:{width,height:900}})
  p.setDefaultTimeout(10000);p.on('pageerror',e=>errors.push(e.message))
  await p.goto(base);await p.locator('.homeHero').waitFor()
  assert.equal(await p.locator('nav a[href="#study"]').count(),0)
  assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
  await click(p,'nav a[href="#multiplayer"]');await p.getByText('Coming soon',{exact:true}).waitFor()
  await click(p,'nav a[href="#learn"]');await p.locator('.rulePieces').waitFor()
  assert.equal(await p.locator('.rulePieces>div').count(),8)
  await click(p,'footer a[href="#credits"]');await p.locator('.creditLinks').waitFor()
  assert(!/Yipeng Lu/.test(await p.locator('main').innerText()))
  await click(p,'nav a[href="#play"]');await p.locator('#position .sq').first().waitFor()
  await click(p,'[data-mode="local"]');await act(p,'start')
  await p.waitForURL(/#play\//);await p.getByText('Pass & play',{exact:true}).first().waitFor()
  await p.evaluate(()=>window.originalTile=document.querySelector('[data-sq="0"]'))
  await tile(p,'e2').click()
  assert(await p.evaluate(()=>window.originalTile===document.querySelector('[data-sq="0"]')))
  let release,entered;const gate=new Promise(r=>release=r),seen=new Promise(r=>entered=r)
  await p.route('**/api/act',async route=>{entered();await gate;await route.continue()})
  try{
   await tile(p,'e4').click();await seen
   assert.match(await tile(p,'e4').getAttribute('aria-label'),/White Pawn/)
   assert.match(await tile(p,'e2').getAttribute('aria-label'),/Empty/)
   await p.getByText('Saving move…',{exact:true}).waitFor()
  }finally{release()}
  await p.waitForFunction(()=>!document.querySelector('.desc')?.textContent.includes('Saving'))
  await p.unroute('**/api/act')
  await p.route('**/api/act',route=>route.fulfill({status:422,contentType:'application/json',body:JSON.stringify({message:'Test rejection'})}))
  await move(p,'e8e6')
  await p.getByText('Test rejection',{exact:true}).waitFor()
  assert.match(await tile(p,'e8').getAttribute('aria-label'),/Black Pawn/)
  assert.match(await tile(p,'e6').getAttribute('aria-label'),/Empty/)
  await p.unroute('**/api/act')
  await p.reload();await p.getByText('Black to move',{exact:true}).waitFor()
  assert.match(await tile(p,'e4').getAttribute('aria-label'),/White Pawn/)
  const src=await tile(p,'e8').boundingBox(),dst=await tile(p,'e6').boundingBox()
  await p.mouse.move(src.x+src.width/2,src.y+src.height/2)
  await p.mouse.down();await p.mouse.move(dst.x+dst.width/2,dst.y+dst.height/2,{steps:5});await p.mouse.up()
  await p.waitForFunction(()=>document.querySelector('[aria-label^="e6 · Black Pawn"]')&&!document.querySelector('.desc')?.textContent.includes('Saving'))
  await click(p,'nav a[href="#play"]');await click(p,'[data-mode="bot"]');await click(p,'[data-value="250"]');await act(p,'start')
  await p.getByText('Your move',{exact:true}).waitFor()
  await move(p,'e2e4');await p.locator('.numbers').waitFor();await p.getByText('Your move',{exact:true}).waitFor()
  await p.close()
 }
 assert.deepEqual(errors,[])
 console.log('Navigation, rules, credits, stable squares, optimistic move, rollback, drag, reload and bot passed')
}finally{await browser.close();server.close();db.close()}
