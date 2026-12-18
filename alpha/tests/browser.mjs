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
async function point(p,name,offset=.5){
 const r=await tile(p,name).boundingBox()
 return [r.x+offset*r.width,r.y+offset*r.height]
}
async function slide(p,a,b,button='right'){
 await p.mouse.move(...await point(p,a))
 await p.mouse.down({button})
 await p.mouse.move(...await point(p,b),{steps:6})
 await p.mouse.up({button})
}
async function boardChecks(p){
 assert((await p.locator('#position .board').boundingBox()).y>=0)
 const toggle=p.getByRole('switch',{name:'Show supply lines'})
 assert.equal(await toggle.getAttribute('aria-checked'),'true')
 assert.equal(await p.locator('.wires line').count(),44)
 await slide(p,'e2','e4');await slide(p,'b1','c3')
 await tile(p,'e5').click({button:'right'})
 assert.equal(await p.locator('.marks > *').count(),3)
 assert.match(await p.locator('.marks g').nth(1).locator('path').first().getAttribute('d'),/ L.* L/)
 await toggle.click()
 assert.equal(await p.locator('.wires line').count(),0)
 assert.equal(await p.locator('.marks > *').count(),3)
 await act(p,'flip');await slide(p,'e2','e4')
 assert.equal(await p.locator('.marks > *').count(),2)
 await act(p,'flip');await act(p,'erase');await toggle.click()
 await act(p,'annotate');await slide(p,'e2','e4','left')
 assert.equal(await p.locator('.marks > *').count(),1)
 await p.keyboard.press('Escape')
 assert.equal(await p.locator('.marks > *').count(),0)
 assert.match(await tile(p,'e2').getAttribute('aria-label'),/White Pawn/)
 await slide(p,'e2','d2','left')
 assert.equal(await p.locator('.sq.selected').count(),0)
 await p.mouse.move(...await point(p,'e2',.18));await p.mouse.down()
 const [x,y]=await point(p,'e4')
 await p.mouse.move(x,y,{steps:6})
 const ghost=await p.locator('.dragPiece').boundingBox()
 assert(Math.abs(ghost.x+ghost.width/2-x)<1.2&&Math.abs(ghost.y+ghost.height/2-y)<1.2)
 await p.evaluate(()=>window.dispatchEvent(new Event('blur')))
 await p.mouse.up()
 assert.equal(await p.locator('.dragPiece,.held,.dropHere,.sq.selected').count(),0)
 assert.match(await tile(p,'e2').getAttribute('aria-label'),/White Pawn/)
}
async function touchChecks(){
 const touchPage=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
 touchPage.setDefaultTimeout(6000)
 touchPage.on('pageerror',e=>errors.push(e.message))
 await touchPage.goto(base+'/#play')
 await click(touchPage,'[data-mode="local"]')
 await act(touchPage,'start')
 await touchPage.waitForURL(/#play\//)
 await touchPage.locator('.desc').waitFor()
 const finger=await touchPage.context().newCDPSession(touchPage)
 const sendPoint=(type,x,y)=>finger.send('Input.dispatchTouchEvent',{type,touchPoints:x==null?[]:[{x,y,id:1}]})
 async function slide(from,to,draw=false,cancel=false){
  const [x,y]=await point(touchPage,from),[u,v]=await point(touchPage,to)
  await sendPoint('touchStart',x,y)
  for(let i=1;i<=8;i++)await sendPoint('touchMove',x+(u-x)*i/8,y+(v-y)*i/8)
  if(!draw){
   await touchPage.waitForSelector('.dragPiece')
   assert(await tile(touchPage,to).evaluate(t=>t.classList.contains('dropHere')))
  }
  await sendPoint(cancel?'touchCancel':'touchEnd')
 }

 await touchPage.tap('[data-do=annotate]')
 await slide('b1','c3',true)
 await tile(touchPage,'e5').tap()

 assert.equal(await touchPage.locator('.marks g').count(),1)
 assert.equal(await touchPage.locator('.marks rect').count(),1)
 await touchPage.tap('[data-do=annotate]')
 await slide('e2','e4',false,true)
 assert.equal(await touchPage.locator('.dragPiece,.dropHere,.held,.selected').count(),0)
 assert.match(await tile(touchPage,'e2').getAttribute('aria-label'),/White Pawn/)
 await slide('e2','e4')
 await touchPage.getByText('Black to move',{exact:true}).waitFor()
 assert.match(await tile(touchPage,'e4').getAttribute('aria-label'),/White Pawn/)
 await touchPage.getByText('Pass & play',{exact:true}).waitFor()
 await slide('e8','e6')
 await touchPage.getByText('White to move',{exact:true}).waitFor()
 await touchPage.getByText('Pass & play',{exact:true}).waitFor()
 await touchPage.tap('[data-do=flip]');await slide('e5','d3')
 await touchPage.getByText('Black to move',{exact:true}).waitFor()
 await touchPage.getByText('Pass & play',{exact:true}).waitFor()
 assert.match(await tile(touchPage,'d3').getAttribute('aria-label'),/Golden Knight/)
 await touchPage.close()
}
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
  for(const [name,level] of [['Alpha','Baby'],['Beta','Beginner'],['Gamma','Intermediate'],['Delta','Max']]){
   await p.getByRole('button',{name:name+' '+level}).click()
   assert.equal(await p.locator('#north .player b').textContent(),name)
  }
  await click(p,'[data-mode="local"]');await act(p,'start')
  await p.waitForURL(/#play\//);await p.getByText('Pass & play',{exact:true}).first().waitFor()
  await boardChecks(p)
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
  assert.equal(await p.locator('#north .player b').textContent(),'Alpha')
  assert.match(await p.locator('.numbers').innerText(),/Alpha · Random move/)
  await p.close()
 }
 await touchChecks()
 assert.deepEqual(errors,[])
 console.log('Navigation, rules, credits, stable squares, optimistic move, rollback, mouse and touch drag, annotations, supply, reload and bot profiles passed')
}finally{await browser.close();server.close();db.close()}
