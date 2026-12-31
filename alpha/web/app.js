import {initial,diagram,graph,coord,code,from,to,legal,candidates,replay,key,inCheck,cell,uci,TYPES,after,step,jumps,RULE,LEGACY_RULE,castleMove} from '/shared/rules.js'
import {material,values} from '/material.js'
import {boardInput} from '/gestures.js'
import {BOTS,LADDER,PROFILES,botProfile,botFor} from '/shared/bots.js'
import {membership} from '/membership.js'
import {startReview} from '/review.js'
import {chatRoom} from '/room.js'
import {piece,logo,icon,avatar,scene} from '/art.js'
import {rulesPage,about,credits} from '/book.js'
const $=s=>document.querySelector(s),main=$('#main'),pop=$('#pop')
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const I=icon,B=(a,t,c='',extra='')=>'<button data-do="'+a+'" class="'+c+'" '+extra+'>'+t+'</button>'
const tool=(a,i,title,on=false)=>B(a,I(i,19),'tool '+(on?'on':''),'title="'+title+'" aria-label="'+title+'"')
const link=(n,l,i='')=>'<a href="#'+n+'" class="'+(page===n?'active':'')+'">'+(i?I(i):'')+l+'</a>'
const setTitle=t=>document.title=t+' · Alyton'
const colors=['White','Black'],modeNames={local:'Pass & play',bot:'Vs bot',private:'Invite a friend',casual:'Casual',rated:'Rated'}
const settings={theme:'ink',board:'auto',pieces:'carved',sound:'wood',links:'all',backdrop:'scene',motion:'auto'}
let prefs={...settings},me={},page='home',part='',game=null,record=replay([]),index=0,selected=-1,flip=false,delay=0,timer=0,job=null,thinking=false,offline=false,locked=false,epoch=0,pendingMove=null
let setup={mode:'bot',color:'white',budget:1000,clock:'300',base:300,inc:1,observe:false,target:''}
let queueClocks=new Set(['180+1','300+1']),queueRated=true,botError=false
let review=null,requestReview=''
const plans=membership({B,api,esc,modal,link,me:()=>me,say})
const room=chatRoom({api,esc,B,say,me:()=>me,current:()=>game})
const seasonTitle=()=>me.season?'Season '+me.season:'Season Zero'
const betaNote='Experimental Elo · starts at 400, floor 100. Repeat pairings and bot games carry less weight.'
const discord='<a class="tool discord" href="https://discord.gg/AqKXg2dgYB" target="_blank" rel="noopener noreferrer" title="Join the Alyton Discord" aria-label="Join the Alyton Discord"><svg viewBox="0 0 24 24" width="21" height="21" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M9.3 3.5A18 18 0 0 0 5 4.9C2.4 8.7 1.4 12.2 1.6 16.8a17 17 0 0 0 5.6 2.9l1.2-2a11 11 0 0 1-2-1.1l.5-.4a12 12 0 0 0 10.2 0l.5.4a11 11 0 0 1-2 1.1l1.2 2a17 17 0 0 0 5.6-2.9c.2-4.6-.8-8.1-3.4-11.9a18 18 0 0 0-4.3-1.4l-.6 1.2a17 17 0 0 0-4.2 0ZM8.5 10a1.85 2.2 0 1 0 0 4.4 1.85 2.2 0 1 0 0-4.4Zm7 0a1.85 2.2 0 1 0 0 4.4 1.85 2.2 0 1 0 0-4.4Z"/></svg></a>'
const fallbackNote=()=> 'If no opponent is found within '+(game?.wait??me.wait??20)+' seconds, you will be paired with a computer opponent.'
const eligible=()=>me.member&&me.user
const here=()=>record.positions[index]
async function api(path,data){
 const r=await fetch('/api/'+path,{method:data?'POST':'GET',cache:'no-store',headers:data?{'content-type':'application/json','x-alyton':'1'}:{},body:data?JSON.stringify(data):undefined})
 let a;try{a=await r.json()}catch{throw Error('Service unavailable. Try reconnecting.')}
 if(!r.ok)throw Object.assign(Error(a.message),{status:r.status})
 if(a.offset>0&&a.id&&a.events){
  const prefix=game?.id===a.id&&game.events?.length>=a.offset?game.events.slice(0,a.offset):[]
  while(prefix.length<a.offset){
   const h=await api('moves?id='+encodeURIComponent(a.id)+'&after='+prefix.length)
   if(!h.events.length)throw Error('History unavailable. Reload this game.')
   prefix.push(...h.events.slice(0,a.offset-prefix.length))
  }
  a.events=prefix.concat(a.events)
 }
 return a
}
let toastID
function say(msg){
 $('#toast').textContent=msg;$('#toast').hidden=false
 clearTimeout(toastID);toastID=setTimeout(()=>$('#toast').hidden=true,4100)
}
function modal(title,body){
 pop.innerHTML='<div class="dialogHead"><h2>'+title+'</h2>'+tool('close','close','Close')+'</div>'+body+'<p class="failure" role="alert"></p>'
 if(!pop.open)pop.showModal()
}
function failure(e){let msg=e.message||'Unable to connect.';if(pop.open&&$('.failure'))$('.failure').textContent=msg;else say(msg)}
function nav(){
 $('#header').innerHTML=`<div class="head"><a class="brand" href="#home">${logo()}Alyton</a>
 <nav>${link('home','Home')}${link('play','Vs bot')}${link('multiplayer','Multiplayer')}${link('learn','Rules')}${link('games','Games')}${link('ranks','Ranks')}</nav>
 <div class="account">${page==='home'?discord:''}${tool('style','theme','Appearance')}${me.user?B('profile',avatar(me.user.avatar)+'<span>'+(me.member?plans.name(me.user):'Guest')+'</span>',me.user.premium?'user gilded':'user'):''}
 ${me.member?(me.user?'':B('register','Join','signin')):me.canReturn?B('return','Sign in','signin'):'<a class="signin" href="/signin-with-chatgpt?return_to=%2F" target="_top">Sign in</a>'}</div></div>`
 $('#footer').innerHTML=`<span>Alyton v0.6.2 · Rules <i id="rulesVersion">v0.5</i></span>${link('about','Design')}${link('credits','Credits')}${B('premium','Premium','link')}${B('terms','Terms','link')}${B('privacy','Privacy','link')}${B('report','Report an issue','link')}${me.admin?link('admin','Admin'):''}`
}
function apply(){
 Object.entries(prefs).forEach(([k,v])=>document.body.dataset[k]=v)
 $('#sky').innerHTML=prefs.backdrop==='scene'?scene():''
}
let sound
function note(type='wood'){
 if(prefs.sound==='off')return
 try{
 sound??=new AudioContext()
 sound.resume()
 const glass=prefs.sound==='glass',now=sound.currentTime
 for(let [i,f] of (type==='jump'?[440,660]:type==='check'?[392,293]:type==='capture'?[123,90]:[glass?523:185]).entries()){
  const o=sound.createOscillator(),gain=sound.createGain(),t=now+i*.062
  o.type=glass?'sine':'triangle';o.frequency.setValueAtTime(f*(glass?1.25:1),t)
  if(!glass)o.frequency.exponentialRampToValueAtTime(f*.52,t+.06)
  gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.11,t+.005);gain.gain.exponentialRampToValueAtTime(.0001,t+(glass?.42:.14))
  o.connect(gain);gain.connect(sound.destination);o.start(t);o.stop(t+.48)
 }
 }catch{}
}
const side=s=>s===1?'White':'Black'
const isLive=()=>game?.phase==='live',online=()=>game&&['casual','private','rated'].includes(game.mode)
const botTurn=()=>isLive()&&game.mode==='bot'&&game.mine!==record.p.s
const fmt=(s,i)=>!s?'Untimed':(s%60?s+'s':s/60+' min')+(i?' + '+i+'s':'')
const status=e=>({checkmate:'Checkmate',stalemate:'Stalemate',threefold:'Threefold repetition',resignation:'Resignation',agreement:'Draw agreed',timeout:'Time expired'})[e]||''
function pathToSource(p,g,i){
 if(!p.b[i]||!g.on[i])return []
 const seen=new Set([i]),queue=[[i]]
 for(const path of queue){
  const cur=path.at(-1)
  if(g.seed[cur])return [...path,p.r]
  if(Math.abs(p.b[cur])===6)return path
  for(const [a,b] of g.edges){
   const next=a===cur?b:b===cur?a:-1
   if(next>=0&&!seen.has(next)){seen.add(next);queue.push([...path,next])}
  }
 }
 return []
}
// Immutable position caches; test only the selected piece's candidates.
const viewCache=new WeakMap(),pieceCache=new Map()
function visual(p){
 let v=viewCache.get(p)
 if(!v){const g=graph(p);v={g,checked:inCheck(p,g)?p.b.indexOf(p.s*6):-1,moves:new Map()};viewCache.set(p,v)}
 return v
}
function selectedMoves(p,i){
 if(i<0||i!==p.r&&p.b[i]*p.s<=0)return []
 const v=visual(p)
 if(!v.moves.has(i))v.moves.set(i,candidates(p,v.g).filter(m=>from(m)===i).filter(m=>{
  const [q,h]=after(p,m,v.g);return !inCheck(q,h,p.s)
 }))
 return v.moves.get(i)
}
function pieceMarkup(v){if(!pieceCache.has(v))pieceCache.set(v,piece(v));return pieceCache.get(v)}
function board(p,sel=-1,flipped=false,mode='all',last=-1,suggestion=-1,view=false,existing=null){
 const v=visual(p),g=v.g,moves=selectedMoves(p,sel).map(to)
 if(existing&&existing.firstElementChild?.dataset.sq!==String(flipped?8:72))existing=null
 const route=pathToSource(p,g,sel),idx=i=>flipped?80-i:i
 const x=i=>idx(i)%9*100+50,y=i=>850-Math.floor(idx(i)/9)*100
 const castles=new Map()
 for(const dest of moves){
  const move=castleMove(p,sel*81+dest)
  if(move)castles.set(dest,move.notation)
 }
 let lines='',highlight='',sets=new Set()
 function line(a,b,bright=false,dash=false){
  const k=Math.min(a,b)*81+Math.max(a,b);if(sets.has(k))return;sets.add(k)
  const segment='<line x1="'+x(a)+'" y1="'+y(a)+'" x2="'+x(b)+'" y2="'+y(b)+'" class="'+(bright?'lit':p.b[a]>0?'w':'b')+(dash?' dashed':'')+'"/>'
  if(bright)highlight+=segment
  else lines+=segment
 }
 if(mode!=='off'){
  for(let i=1;i<route.length;i++)line(route[i-1],route[i],true,route[i]===p.r)
  if(sel===p.r||mode==='all'){
   for(let j of jumps[p.r])if(p.b[j])line(j,p.r,sel===p.r,true)
  }
  const king=Math.abs(p.b[sel])===6
  for(const [a,b] of g.edges){
   const direct=king&&(a===sel||b===sel)
   if(mode==='all'||direct)line(a,b,direct)
  }
 }
 const checked=v.checked
 let cells=''
 for(let n=0;n<81;n++){
  const i=idx(n%9+9*(8-Math.floor(n/9))),v=i===p.r?8:p.b[i],name=v?(v===8?'Shared ':side(Math.sign(v))+' ')+TYPES[Math.abs(v)]:'Empty'
  const cond=!v||v===8?'':g.on[i]?'supplied':p.f[i]?'reserve':'inactive'
  let classes=['sq',n%2?'shade':'light',cond,i===sel?'selected':'',route.includes(i)&&mode!=='off'?'route':'',moves.includes(i)?v?'target':'dot':'',i===checked?'danger':'',v===8?'neutral':'']
  if(last>=0&&[from(last),to(last)].includes(i))classes.push('last')
  if(suggestion>=0&&[from(suggestion),to(suggestion)].includes(i))classes.push('suggest')
  let label=coord(i)+' · '+name+(cond?' · '+cond:'')
  if(castles.has(i)){classes.push('castle');label+=' · Castle '+castles.get(i)}
  let tag=view?'div':'button'
  const content=(n%9===0?'<small>'+coord(i)[1]+'</small>':'')+(n>=72?'<small class="file">'+coord(i)[0]+'</small>':'')+(v?pieceMarkup(v):castles.has(i)?'<span>'+castles.get(i)+'</span>':'')
  const signature=String(v)+':'+(castles.get(i)||''),cls=classes.join(' ')
  if(existing){
   const tile=existing.children[n]
   if(tile.className!==cls)tile.className=cls
   if(tile.getAttribute('aria-label')!==label){tile.setAttribute('aria-label',label);tile.title=label}
   if(tile.dataset.content!==signature){tile.innerHTML=content;tile.dataset.content=signature}
  }else cells+='<'+tag+' class="'+cls+'" '+(view?'':'data-sq="'+i+'" data-content="'+signature+'"')+' aria-label="'+label+'" title="'+label+'">'+content+'</'+tag+'>'
 }
 if(existing){const wire=existing.lastElementChild,markup=lines+highlight;if(wire._markup!==markup){wire.innerHTML=markup;wire._markup=markup}return null}
 return '<div class="board" aria-label="Golden Knight board">'+cells+'<svg class="wires" aria-hidden="true" viewBox="0 0 900 900">'+lines+highlight+'</svg></div>'
}
function trace(){
 const p=here(),g=visual(p).g,i=selected
 if(i<0)return ''
 if(i===p.r)return '<b>Golden Knight</b> · Shared by both players. Jump to an empty square.'
 let name=TYPES[Math.abs(p.b[i])],route=pathToSource(p,g,i)
 return '<b>'+name+' · '+coord(i)+'</b> '+(p.f[i]?'Reserve until its owner moves.':!g.on[i]?'Inactive. Quiet moves only.':route.length===1?'Source of supply.':'Supply via '+route.map(coord).join(' › '))+(Math.abs(p.b[i])===7&&selectedMoves(p,i).includes(i*81+p.r)?' · Swap available':'')
}
function clockText(ms){
 let cs=Math.max(0,ms<10000?Math.floor(ms/1000):Math.ceil(ms/1000))
 return Math.floor(cs/60)+':'+String(cs%60).padStart(2,'0')+(ms<10000&&ms>0?'.'+Math.floor(ms/100)%10:'')
}
function trophies(s,summary){
 const taken=summary.captured[s],delta=s*summary.balance
 const labels=[]
 const icons=[1,2,3,7,4,5].map(type=>{
  const count=taken[type]
  if(!count)return ''
  const label=count+' × '+TYPES[type]+' ('+count*values[type]+' pts)'
  labels.push(label)
  return '<span class="taken" title="'+label+'">'+pieceMarkup(-s*type)+(count>1?'<span data-count="'+count+'">×'+count+'</span>':'')+'</span>'
 }).join('')
 const score=delta>0?'+'+delta:delta<0?'−'+(-delta):'0'
 const label=side(s)+' captured '+(labels.join(', ')||'nothing')+'. Estimated material difference '+score+' points.'
 return '<span class="trophies" role="img" aria-label="'+label+'" title="'+label+'">'+icons+'</span>'
}
function bar(s,summary){
 const idx=s===1?0:1
 const current=here().s===s&&(!game||isLive()),g=visual(here()).g
 let person=game?.players?.[idx]||{name:side(s),avatar:s===1?'moon':'rook'}
 if(!game&&page==='play'){
  const bottom=setup.color==='black'?-1:1
  if(setup.mode!=='local'){
   if(s===bottom)person={name:me.member?me.user?.name:'Guest',avatar:me.user?.avatar,premium:me.user?.premium}
   else person=setup.mode==='bot'?{name:botProfile(setup.budget).name,avatar:'crane'}:{name:'Opponent',avatar:'rook'}
  }
 }
 const men=[...here().b].map((a,i)=>a*s>0?i:-1).filter(i=>i>=0),n=men.filter(i=>g.on[i]).length
 const title=person.name||side(s),delta=s*summary.balance
 const score=delta>0?'+'+delta:delta<0?'−'+(-delta):'0'
 return `<div class="player ${current?'current':''}">${avatar(person.avatar)}
 <div class="playerDetails"><div class="nameLine"><b>${plans.name(person,title)}</b><span class="seat">${person.bot?'Bot · ':''}${side(s)}</span>${game?.rated&&person.rating!=null?'<span>'+person.rating+'</span>':''}</div>
 ${trophies(s,summary)}</div>
 ${game?'<span class="materialScore" data-sign="'+Math.sign(delta)+'" title="Estimated material difference" aria-label="'+side(s)+' material difference '+score+' points">'+score+'</span>':''}
 <span class="power" title="Supplied pieces">${I('links',16)} ${n}/${men.length}</span>
 ${game?.base?'<span class="time" id="t'+idx+'"></span>':''}</div>`
}
function tick(){
 if($('#countdown')&&game)$('#countdown').textContent=Math.max(0,Math.ceil((game.deadline-Date.now()-delay)/1000))+'s'
 if(!game?.base||!game.times||!$('#t0'))return
 const times=review?(index?game.events[index-1]?.remaining||game.times:[game.base*1000,game.base*1000]):game.times
 times.forEach((x,i)=>{
  const remaining=x-(isLive()&&game.since&&i===game.events.length%2?Math.max(0,Date.now()+delay-game.since):0)
  $('#t'+i).textContent=clockText(remaining)
  $('#t'+i).classList.toggle('low',remaining<20000)
 })
}
setInterval(tick,180)
function renderBoard(motion=false,selectionOnly=false){
 const position=$('#position');if(!position)return
 const p=here()
 $('#rulesVersion').textContent=p.rights==null?'v0.4':'v0.5'
 const existing=position.firstElementChild
 const html=board(p,selected,flip,prefs.links,record.events[index-1]?.m??-1,review?.highlight()??-1,false,existing)
 if(html!==null)position.innerHTML=html
 review?.decorate(position)
 if(!selectionOnly){
  const summary=material(record,index)
  $('#north').innerHTML=bar(flip?1:-1,summary);$('#south').innerHTML=bar(flip?-1:1,summary)
  $('#tools').innerHTML=tool('flip','turn','Flip board')+tool('sound',prefs.sound==='off'?'mute':'speaker','Sound · '+prefs.sound)+tool('help','info','Quick rules')
  $('[data-do="links"]').setAttribute('aria-checked',String(prefs.links!=='off'))
  tick()
 }
 $('#trace').innerHTML=trace()||'<span class="guide"><i class="disc live"></i>Supplied <i class="disc tired"></i>Reserve <i class="disc sleep"></i>Inactive</span>'
 input.sync(p,flip)
 if(motion&&index&&existing&&prefs.motion!=='off'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const ev=record.events[index-1],unit=position.firstElementChild.clientWidth/9
  const animate=(src,dst)=>{
   const art=position.querySelector('[data-sq="'+dst+'"] .piece');if(!art)return
   const sign=flip?-1:1,dx=(src%9-dst%9)*unit*sign,dy=(Math.floor(dst/9)-Math.floor(src/9))*unit*sign
   art.getAnimations().forEach(x=>x.cancel())
   art.animate([{transform:'translate('+dx+'px,'+dy+'px)'},{transform:getComputedStyle(art).transform}],{duration:90,easing:'ease-out'})
  }
  animate(from(ev.m),to(ev.m))
  if(ev.swap)animate(to(ev.m),from(ev.m))
  if(ev.castle)animate(ev.castle.rookFrom,ev.castle.rookTo)
 }
}
function stage(){
 main.innerHTML=`<div class="arena ${review?'studyArena':''}"><section id="table"><div id="north"></div><div id="position"></div><div id="south"></div><div class="tools"><div id="trace"></div>${review?'<div class="reviewCompact"></div>':''}<div id="tools"></div></div></section>
 <aside id="sidebar">
  <div class="boardControls">
   <button data-do="links" role="switch" aria-checked="true"><span class="switchTrack"></span>Show supply lines</button>
   <button data-do="erase" aria-label="Clear annotations" title="Clear annotations (Esc)" hidden>Clear</button>
   <button data-do="annotate" aria-pressed="false" title="Draw arrows or mark squares. You can also right-drag on the board.">${I('annotate',17)} Annotate</button>
  </div>
  <div id="panel"></div><div id="matchRoom"></div>
 </aside></div>`
 renderBoard();panel()
}
const group=(key,values,val)=>'<div class="segments">'+values.map(([k,t])=>B('pick',t,String(k)===String(val)?'chosen':'','data-field="'+key+'" data-value="'+k+'" aria-pressed="'+(String(k)===String(val))+'"')).join('')+'</div>'
const choose=(name,values,v,attr='')=>'<select name="'+name+'" aria-label="'+name+'" '+attr+'>'+values.map(([k,t])=>'<option value="'+k+'" '+(v==k?'selected':'')+'>'+t+'</option>').join('')+'</select>'
function home(){
 main.innerHTML=`<article class="home"><div class="homeHero"><section class="homeCopy"><p class="kicker">Golden Knight · ${seasonTitle()}</p><h1>Alyton</h1><p class="homeLead">Chess, with a shared knight and an army held together by connections.</p><p>Keep your pieces supplied, break your opponent’s links, and watch the board change with a single move.</p><div class="homeActions"><a class="primary" href="#play">${I('play',20)} Play vs bot</a><a href="#learn" class="secondaryAction">Read the rules ${I('step',15)}</a></div></section><div class="homeFilm">
 <a class="filmLink" href="https://www.youtube.com/watch?v=t1BWFbWLqA4" target="_blank" rel="noopener noreferrer" aria-label="Watch Killing Stockfish with Mathematics on YouTube">
 <img src="https://i.ytimg.com/vi/t1BWFbWLqA4/hqdefault.jpg" alt="" width="480" height="360">
 <span class="filmPlay">${I('play',28)}</span></a>
 <a class="filmTitle" href="https://www.youtube.com/watch?v=t1BWFbWLqA4" target="_blank" rel="noopener noreferrer">Killing Stockfish with Mathematics</a>
 <div class="filmMeta"><span>Video essay · YouTube</span>${me.user?.premium?plans.badge:plans.offer()}</div>
 </div></div><div class="homeMenu"><a href="#multiplayer"><h2>Multiplayer</h2><p>Find a rated match or invite a friend.</p></a><a href="#games"><h2>My games</h2><p>Continue a game or look back at past moves.</p></a><a href="#about"><h2>Behind the design</h2><p>Why this game exists and the math behind it.</p></a></div></article>`
}
function multiplayerPage(){
 const clocks=['60+1','180+1','300+1','600+1','900+1','1800+1']
 const user=eligible()
 main.innerHTML=`<article class="lobby">
 <header class="lobbyhead">${scene()}<div><p class="kicker">Alyton v0.6.2 · ${seasonTitle()}</p><h1>Multiplayer</h1></div></header>
 <div class="lobbybody">
 <div class="lobbytitle"><b>${user?plans.name(user):'Play online'}</b><span>${user?user.rating+' Elo'+(user.rated<10?' · provisional':''):'Sign in to match'}</span></div>
 <div class="segments">${[true,false].map(v=>B('queueMode',v?'Rated':'Casual',queueRated===v?'chosen':'','data-value="'+v+'" aria-pressed="'+(queueRated===v)+'"')).join('')}</div>
 <h2>Time controls</h2>
 <div class="clockGrid">${clocks.map(s=>{const [base,inc]=s.split('+');return B('queueClock','<span>'+base/60+' + '+inc+'</span><small>'+(+base<120?'Bullet':+base<600?'Blitz':'Rapid')+'</small>',queueClocks.has(s)?'chosen':'','data-clock="'+s+'" aria-pressed="'+queueClocks.has(s)+'"')}).join('')}</div>
 <p>Each move adds one second. Select several clocks to find a match sooner. Private games use your first selection and are unrated.</p>
 ${user?B('queue','Find a match','primary wide',queueClocks.size?'':'disabled'):B(me.member?'register':'login',me.member?'Choose your username':'Sign in to play','primary wide')}
 <p>${fallbackNote()} ${queueRated?'Bot games here also count toward Elo. '+betaNote:''}</p>
 <div class="lobbyfoot">${user?B('invite','Private link','link')+B('friends','Friends','link'):link('play','Play a bot as guest')}${link('ranks','Leaderboard')}</div></div></article>`
}
async function enterQueue(privateGame=false,target=''){
 if(locked)return
 const controls=[...queueClocks]
 if(!controls.length&&!privateGame)return say('Select a time control.')
 const [base,inc]=(controls[0]||'300+1').split('+').map(Number)
 const my=epoch;locked=true
 try{
  const table=await api('create',{mode:privateGame?'private':queueRated?'rated':'casual',controls,base,inc,color:'random',target})
  if(my===epoch)location.hash='play/'+table.id
 }finally{if(my===epoch)locked=false}
}
async function ranks(offset=0){
 const data=await api('standings?offset='+offset)
 if(page!=='ranks')return
 main.innerHTML=`<article class="reading ranking"><p class="kicker">${seasonTitle()} · Rated play</p><h1>Leaderboard</h1>
 <p>${betaNote} A ◆ marks a player with fewer than ten completed rated games.</p>
 <table><thead><tr><th>#</th><th>Player</th><th>Elo</th><th>Games</th><th>W</th><th>L</th><th>D</th></tr></thead>
 <tbody>${data.rows.map((u,i)=>'<tr><td>'+(offset+i+1)+'</td><td>'+link('profile/'+u.name,plans.name(u))+'</td><td>'+u.rating+(u.rated<10?' <span aria-label="Provisional">◆</span>':'')+'</td><td>'+u.rated+'</td><td>'+u.wins+'</td><td>'+(u.rated-u.wins-u.draws)+'</td><td>'+u.draws+'</td></tr>').join('')}</tbody></table>
 ${!data.rows.length?'<p>Finish a rated game with a public profile to take the first spot.</p>':''}
 <div class="row">${offset?B('ranking','Previous','','data-offset="'+(offset-50)+'"'):''}${data.more?B('ranking','Next','','data-offset="'+(offset+50)+'"'):''}${link('multiplayer','Find a match')}</div></article>`
}
function setupPanel(){
 const d=setup
 return `<div class="sidebox"><div class="scenery">${scene()}<div><small>Golden Knight</small><h1>${d.mode==='local'?'Local game':'Vs bot'}</h1></div></div>
 <section class="setup"><div class="modes">${[['bot','ai','Vs bot'],['local','friends','Local']].map(([k,i,l])=>B('mode',I(i,22)+l,d.mode===k?'chosen':'','data-mode="'+k+'"')).join('')}</div>
 ${d.mode==='bot'?'<label>Opponent</label><div class="botChoices" role="group" aria-label="Bot difficulty">'+BOTS.map(b=>B('pick','<span>'+b.name+'</span><small>'+b.level+'</small>',b.budget===d.budget?'chosen':'','data-field="budget" data-value="'+b.budget+'" aria-pressed="'+(b.budget===d.budget)+'"')).join('')+'</div>':'<p>Play both sides on this device.</p>'}
  ${d.mode==='bot'?(d.budget===8000?'<small>Delta · Maximum strength, unrated practice</small>':eligible()?'<label class="check ratedChoice"><input type="checkbox" name="ratedBot" '+(d.rated?'checked':'')+'>Rated vs '+botProfile(d.budget).name+' · '+me.bots[botProfile(d.budget).name]+' Elo</label>'+(d.rated?'<small>'+betaNote+'</small>':''):'<small>Unrated practice · '+B(me.member?'register':'login','Sign in for Elo','link')+'</small>'):''}
 <label>Time control ${I('clock',16)}</label>
 ${group('clock',[...(d.rated&&d.mode==='bot'?[]:[['0','Untimed']]),['180','3 + 1'],['300','5 + 1'],['600','10 + 1'],['custom',I('gear',17)+'<span class="sr">Custom</span>']],d.clock)}
 ${d.clock==='custom'?'<div class="custom"><label>Seconds per side<input name="base" type="number" min="10" max="10800" value="'+d.base+'"></label><label>Increment (s)<input name="inc" type="number" value="'+d.inc+'" min="0" max="120"></label></div>':''}
 ${d.mode==='bot'?'<label>Your side</label>'+group('color',[['white','<i class="disc white"></i>White'],['random','<i class="disc half"></i>Random'],['black','<i class="disc black"></i>Black']],d.color):''}
 ${B('start',I('play',18)+(d.mode==='local'?'Start local game':'Start game'),'primary wide')}
 </section></div><a class="learnrow" href="#learn">${I('learn',24)}<div><b>New here?</b><span>Read the rules</span></div>${I('step',17)}</a>`
}
function history(grade=()=>'',controls=true){
 let list=record.events.map((e,i)=>(i%2?'':'<span>'+(i/2+1)+'.</span>')+B('seek',esc(e.label)+grade(i),index===i+1?'chosen':'','data-to="'+(i+1)+'"')).join('')
 const body='<div class="moves" data-ply="'+index+'">'+(list||'<div class="empty">Moves will appear here.</div>')+'</div>'
 return controls?body+'<div class="strip">'+tool('first','first','Start position')+tool('prev','prev','Previous move')+'<span>'+index+' / '+record.events.length+'</span>'+tool('next','step','Next move')+tool('last','last','Last move')+'</div>':body
}
function positionTitle(){
 const p=here(),end=index===record.events.length&&record.end
 return end?status(end):side(p.s)+(visual(p).checked>=0?' in check':' to move')
}
const info=r=>!r?'':'<span class="numbers">'+esc(r.bot||botFor(game).name)+' · '+(r.version==='Random'?'Random move':r.selection==='softmax'?'Weighted choice':'d'+(r.depth||0)+' · '+(r.nodes||0).toLocaleString()+' nodes · '+(r.ms||0)+' ms')+'</span>'
function panel(){
 const box=$('#panel');if(!box)return
 if(review){
  const focused=box.contains(document.activeElement)?document.activeElement?.dataset:null
  const oldScroll=box.querySelector('.moves')?.scrollTop
  const opened=box.querySelector('.reviewNote')?.open
  box.innerHTML=review.panel()
  if(focused?.do)Array.from(box.querySelectorAll('button')).find(b=>b.dataset.do===focused.do&&b.dataset.to===focused.to&&b.dataset.grade===focused.grade&&b.dataset.seat===focused.seat)?.focus({preventScroll:true})
  review.decorate($('#position'))
  if(opened)box.querySelector('.reviewNote').open=true
  const list=box.querySelector('.moves'),cur=list?.querySelector('.chosen')
  if(list&&oldScroll!=null&&list.dataset.ply===String(index)&&list.dataset.ply===box.dataset.lastPly)list.scrollTop=oldScroll
  else if(cur)list.scrollTop=cur.offsetTop-list.offsetTop-list.clientHeight/2
  box.dataset.lastPly=String(index)
  return
 }
 const onlineGame=online()
 if(page==='play'&&!game){box.innerHTML=setupPanel();return}
 const viewing=index!==record.events.length
 const bot=game.mode==='bot'?botFor(game):null
 const heading=game.phase==='wait'&&game.controls?game.controls.map(s=>fmt(...s.split('+').map(Number))).join(' · '):(bot?'Bot · '+bot.name+' · '+bot.level:onlineGame?'Human · '+modeNames[game.mode]:modeNames[game.mode])+' · '+fmt(game.base,game.inc)
 if(game.phase==='wait'||game.phase==='invite'){
  const waiting=game.phase==='wait',queued=['casual','rated'].includes(game.mode)
  box.innerHTML=`<div class="sidebox pad"><p class="kicker">${heading}</p><h1>${waiting?queued?'Searching <span id="countdown">…</span>':'Waiting for a friend':esc(game.name)+' invites you'}</h1>
  <p>${waiting?queued?fallbackNote():'Send the game link to the person you want to play. The invitation lasts one day.':'You will take the open seat. The clock starts when you join.'}</p>
  ${game.observe?'<p>Spectators with the link are allowed.</p>':''}
  ${waiting?(queued?'':B('share','Copy game link','primary wide'))+B('cancel','Cancel','wide'):B('join','Join game','primary wide')}</div>`
 }else{
  const playing=isLive(),mine=game.mine,ev=record.events[index-1],invite=game.offer
  const desc=!playing?status(game.reason)+' · '+game.result:viewing?'Reviewing ply '+index:mine===0?'Spectating':pendingMove?'Saving move…':thinking?bot.name+' is thinking…':game.mode==='local'?'Pass & play':game.mine===here().s?'Your move':'Waiting for opponent'
  box.innerHTML=`<div class="sidebox pad"><p class="kicker">${heading}</p>
  <h1>${playing||viewing?positionTitle():game.result==='½-½'?'Draw':(game.result==='1-0'?'White':'Black')+' wins'}</h1>
  <p class="desc">${offline?'Reconnecting…':desc}</p>
  ${game.fallback?'<small>Matched with a computer after '+(game.wait??20)+' seconds.</small>':''}
  ${game.rated?'<div class="eloNote">'+(game.changes&&mine?'Your rating · '+game.players[mine===1?0:1].rating+' → '+(game.players[mine===1?0:1].rating+game.changes[mine===1?0:1]):'Rated · '+(game.season==null?'Preseason':game.season?'Season '+game.season:'Season Zero'))+'</div>':''}
  ${botError&&playing?B('thinkAgain','Retry server move','wide'):''}
  ${onlineGame&&playing&&invite&&mine?(mine===invite?'<p>Draw offered</p>':'<p>Opponent offers a draw</p><div class="row">'+B('accept','Accept')+B('decline','Decline')+'</div>'):''}
  ${history()}<div class="hint">${ev?(ev.jump?'Golden Knight':ev.swap?'General swap':ev.label)+' · '+ev.live+'/'+ev.total+' supplied · '+ev.tired+' reserve'+info(ev.engine):'Select a piece to inspect its supply path.'}</div>
  ${viewing&&playing?B('last','Return to live play','primary wide'):''}
  ${playing&&mine?'<div class="row">'+(game.mode==='bot'?'':B(onlineGame?'offer':'agree','Draw','',invite?'disabled':''))+B('resign',I('flag',15)+'Resign')+'</div>':''}
  ${!playing?(mine?B('rematch',onlineGame?'Unrated rematch':game.fallback?'Queue again':'Rematch','primary wide'):'')+'<div class="row">'+(game.events.length?link('review/'+game.id,'Game Review'):'')+B('export','Export')+'</div>':''}
  ${game.observe?B('share','Copy spectator link','wide'):''}<a class="subtle" href="#play">${playing?'Back to setup · game stays live':'New game'}</a></div>`
 }
 let list=$('.moves');if(list){let v=list.querySelector('.chosen');list.scrollTop=v?v.offsetTop-list.offsetTop-list.clientHeight/2:0}
}
function stop(){
 if(job)job.terminate();job=null;thinking=false
}
function compute(){
 stop();thinking=true;panel()
 if(game.rated){
  const my=epoch,id=game.id,rev=game.rev
  api('act',{id,rev,op:'think'}).then(r=>{
   if(my!==epoch)return
   thinking=false;accept(r)
  }).catch(e=>{
   if(my!==epoch||game?.rev!==rev)return
   thinking=false;botError=true;panel()
   say(e.status===409?'A server search is already running.':'Server search interrupted. Retry in 20 seconds.')
  })
  return
 }
 const w=new Worker('/worker.js',{type:'module'});job=w
 w.onmessage=({data})=>{
  if(job!==w)return
  stop()
  if(data.move>=0)act('move',{m:data.move,info:data})
  else panel()
 }
 w.onerror=()=>{stop();say('Search stopped. Reload to retry.');panel()}
 w.postMessage({p:record.p,keys:record.keys.slice(),ms:game.budget,botId:game.botId})
}
function accept(data,presented=false){
 if(game&&game.id===data.id&&game.rev>data.rev)return
 const same=game?.id===data.id
 const watch=same&&index<record.events.length
 const play=same&&data.events?.length>record.events.length
 if(part!==data.id){
  historyURL(data.id);part=data.id
 }
 const prev=game
 if(!same)input.reset()
 game=data;delay=game.now-Date.now()
 if(!same||prev.rev!==game.rev){botError=false;if(game.rated)thinking=false}
 if(game.phase==='done'&&game.rated&&game.mine)api('me').then(r=>{me=r;nav()}).catch(()=>{})
 if(!same||prev?.phase!==data.phase&&isLive()){flip=game.mine===-1;selected=-1}
 if(!same||play||data.events?.length!==record.events.length){
  if(same&&data.events?.length===record.events.length+1){
   const ev=data.events.at(-1),p=after(record.p,ev.m)[0]
   record.positions.push(p);record.keys.push(key(p));record.events.push(ev);record.p=p;record.end=data.reason
  }else record=replay(data.events||[],initial(data.rule))
  if(!watch)index=record.events.length
  selected=-1
 }
 if(game.phase==='cancelled'){say('Table closed.');location.hash='play';return}
 if(!isLive())stop()
 if(!$('#table'))stage()
 else{renderBoard(play&&!watch&&!presented);panel()}
 room.render(game,data.messages)
 if(play&&!presented){const e=data.events.at(-1);note(e.check?'check':e.jump||e.swap?'jump':e.cap?'capture':'wood')}
 if(botTurn()&&!job&&!thinking&&!botError)compute()
}
function historyURL(id){window.history.replaceState(null,'','#play/'+id)}
// Optimistic presentation only; persistence, clocks and results remain authoritative.
async function act(op,extra={}){
 if(locked||!game)return
 const my=epoch,id=game.id,rev=game.rev
 locked=true
 let preview=null
 try{
  if(op==='move'&&isLive()&&index===record.events.length){
   const r=step(record.p,extra.m,record.keys,extra.info)
   if(r){
    preview={record,index};pendingMove=preview
    record={p:r.q,keys:[...record.keys,r.k],events:[...record.events,r.event],positions:[...record.positions,r.q],end:r.end}
    index=record.events.length;selected=-1
    renderBoard(false);panel()
    note(r.event.check?'check':r.event.jump||r.event.swap?'jump':r.event.cap?'capture':'wood')
   }
  }
  const r=await api('act',{id,rev,op,...extra})
  if(epoch!==my)return
  if(preview){record=preview.record;index=preview.index;pendingMove=null}
   if(r.cancelled){location.hash=online()?'multiplayer':'play';return}
  if(r.id!==id){location.hash='play/'+r.id;return}
  const confirmed=!!preview&&r.events?.length===preview.record.events.length+1&&r.events.at(-1)?.m===extra.m
  accept(r,confirmed)
 }catch(e){
  if(epoch!==my)return
  if(preview){record=preview.record;index=preview.index;pendingMove=null;selected=-1;renderBoard();panel()}
  failure(e)
  try{const fresh=await api('game?id='+id);if(epoch===my)accept(fresh)}catch{if(epoch===my){offline=true;panel()}}
 }finally{if(epoch===my){locked=false;pendingMove=null}}
}
async function poll(my){
 if(my!==epoch||page!=='play'||!game||['done','cancelled'].includes(game.phase))return
 try{
  if(!locked){
   const data=await api('game?id='+game.id+'&rev='+game.rev+(online()&&game.mine?room.query():''))
   if(my!==epoch)return
   if(locked){timer=setTimeout(()=>poll(my),500);return}
   if(offline){offline=false;panel()}
   if(!data.unchanged)accept(data)
   else{delay=data.now-Date.now();if(online()&&game.mine)room.render(game,data.messages)}
  }
 }catch(e){if(my===epoch){offline=true;panel()}}
 if(my===epoch)timer=setTimeout(()=>poll(my),offline?3000:game.phase==='wait'&&game.controls?Math.max(200,Math.min(1100,game.deadline-Date.now()-delay)):document.hidden?5000:online()?1100:2000)
}
async function startGame(){
 if(locked)return
 if(!me.user)return register()
 const data={...setup,rated:!!(eligible()&&setup.rated&&setup.mode==='bot')};if(data.clock!=='custom'){data.base=+data.clock;data.inc=data.base?1:0}
 const my=epoch;locked=true
 const button=$('#panel [data-do="start"]')
 if(button){button.disabled=true;button.textContent='Starting…'}
 try{
  const r=await api('create',data)
  if(my!==epoch)return
  setup.target='';accept(r)
  // Starting from the controls below the board can leave the upper ranks offscreen.
  const table=$('#table').getBoundingClientRect()
  if(table.top<0)window.scrollTo(0,table.bottom+scrollY<=innerHeight?0:table.top+scrollY)
  clearTimeout(timer);timer=setTimeout(()=>poll(my),1000)
 }catch(e){if(my===epoch){panel();failure(e)}}
 finally{if(my===epoch)locked=false}
}
function navigate(n,preserve=false){
 if(!preserve)review?.clearPreview()
 if(locked)return
 input.cancel()
 selected=-1;index=Math.max(0,Math.min(n,record.events.length));renderBoard();panel()
}
function hit(i){
 if(locked)return
 const p=here(),m=selected*81+i
 if(selected>=0&&selectedMoves(p,selected).includes(m)){
  if(!game)return say('Start a game first.')
  if(!isLive()||index!==record.events.length)return say(isLive()?'Return to live play first.':'This game is finished.')
  if(botTurn()||online()&&game.mine!==p.s)return
  return act('move',{m})
 }
 selected=(i===p.r||p.b[i])&&selected!==i?i:-1
 renderBoard(false,true)
}
function saveJson(name,data){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
 a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),4000)
}
function appearance(){
 const item=(name,title,options)=>'<label>'+title+choose(name,options,prefs[name],'data-pref')+'</label>'
 modal('Make it yours',`<div class="skins">${[['ink','Dusk'],['night','Sumi'],['grid','Blueprint'],['sakura','Sakura'],['cloud','Porcelain']].map(([k,n])=>B('skin','<i data-theme="'+k+'"></i>'+n,prefs.theme===k?'chosen':'','data-k="'+k+'"')).join('')}</div>
 <div class="choices">${item('board','Squares',[['auto','Theme default'],['jade','Evergreen'],['oak','Walnut'],['slate','Slate'],['plum','Wisteria'],['mono','Monochrome']])}
 ${item('pieces','Pieces',[['carved','Enamel'],['print','Woodcut']])}
 ${item('backdrop','Background',[['scene','Mountain fog'],['lines','Graph paper'],['plain','Solid']])}
 ${item('sound','Sound',[['wood','Wood'],['glass','Glass'],['off','Silent']])}
 ${item('links','Network',[['all','All connections'],['path','When selected'],['off','Hidden']])}
 ${item('motion','Motion',[['auto','Use device setting'],['off','Reduced']])}</div><p>Changes are saved as you go.</p>`)
}
let saveChain=Promise.resolve()
function customize(k,v){
 prefs[k]=v;apply();nav();renderBoard()
 const snapshot={...prefs}
 if(me.user)saveChain=saveChain.then(()=>api('settings',snapshot)).catch(failure)
}

function signIn(){
 if(me.canReturn){modal('Sign in',B('return','Return to your profile','primary wide'));return}
 modal('Keep your games','<p>Sign in with ChatGPT to choose a handle and keep your profile and games. Your guest games stay with this browser. Account recovery is handled by your sign-in provider.</p><a href="/signin-with-chatgpt?return_to=%2F" target="_top" class="primary wide">Sign in with ChatGPT</a>')
}
const termsText='<p>Play your own rated moves without assistance. One account per player. No impersonation, harassment, rating manipulation or automated play. We may moderate profiles, suspend abuse and correct beta ratings. Use Report an issue for help or review.</p>'
const privacyText='<p>Match chat is for the two players. Messages are accessible for 24 hours and purged on subsequent chat activity or operator cleanup. Reporting shares a message with the owner for moderation for up to 90 days before cleanup. Chat is excluded from research. We save Premium status, membership changes and your most recent free review window to manage access. Stripe processes Premium payments. We store a transaction reference, purchase time and membership status, never card numbers. Your Premium badge follows your profile visibility. Sites handles sign-in. Alyton uses a site-specific sign-in reference and permanent player ID. It stores your profile and preferences, games, clocks, search diagnostics, ratings and abuse reports to run games, provide replays and enforce fair play. Your username, profile and statistics are public unless hidden. Opponents can see your name. Keep personal information out of your handle and bio.</p><p>Account records stay until deletion. Shared games remain for opponents as Former player. Guest cookies last 30 days. Guest-only games are eligible for cleanup after 30 days and reports after 90. Use Profile to change privacy or delete your account. Contact the operator through Report an issue.</p>'
const researchText='<p>Optional and off by default. Allow future completed bot games or games with another consenting member to qualify for pseudonymized analysis of strategy and engine performance. Only the owner can export eligible games for 90 days. Distinctive moves may be recognizable. Withdrawal in Profile excludes earlier games too. To request removal from existing copies, use Report an issue. No formal study is underway. Declining has no effect on play.</p>'
function register(){
 modal('Choose your handle','<p>Your public username, games, move times and ratings are saved for matchmaking, replays and fair play. You can hide your profile.</p><form id="register"><label>Username<input name="name" pattern="[A-Za-z][A-Za-z0-9_]{2,19}" autocomplete="username" required placeholder="3–20 characters"></label><details><summary>Terms of Service</summary>'+termsText+'</details><details><summary>Privacy Notice</summary>'+privacyText+'</details><label class="check"><input type="checkbox" name="terms" required>I accept the Terms and acknowledge the Privacy Notice.</label><details><summary>Optional research participation</summary>'+researchText+'</details><label class="check"><input type="checkbox" name="allow">I consent to research use of eligible games (optional).</label><button class="primary wide">Create profile</button></form>'+B('visit','Play as guest','wide')+'<a class="subtle" href="/signout-with-chatgpt?return_to=%2F" target="_top">Sign out</a>')
}
let pic=''
function editProfile(){
 pic=me.user.avatar
 modal('Edit profile',`<form id="edit"><div class="portrait">${avatar(pic)}<label>Change picture<input type="file" accept="image/jpeg,image/png,image/webp" name="upload"></label></div>
 <div class="avatars">${['moon','jade','crane','blossom','fox','rook'].map(k=>B('avatar',avatar(k),'','type="button" data-pic="'+k+'" aria-label="'+k+'"')).join('')}</div>
 <label>Handle<input required maxlength="20" value="${esc(me.user.name)}" name="name"></label>
 <label>Bio<textarea name="bio" maxlength="240">${esc(me.user.bio)}</textarea></label>
 <label class="check"><input type="checkbox" name="hidden" ${me.user.hidden?'checked':''}>Hide my public profile and block new friend requests</label><button class="primary wide">Save profile</button></form>
 ${B('privacy','Research & privacy','wide')}${B('delete','Delete account','link negative')}`)
}
async function friends(){
 if(!me.member)return signIn()
 const f=await api('shelf')
 modal('Friends',`<form id="friend" class="row"><input placeholder="Player handle" name="name" required aria-label="Player handle"><button class="primary">Add</button></form>
 ${f.friends.map(({accepted,name,avatar:v,sent,premium})=>'<div class="friend">'+avatar(v)+link('profile/'+name,plans.name({name,premium}))+(accepted?B('challenge','Challenge','mini','data-user="'+name+'"'):sent?'<small>Sent</small>':B('acceptfriend','Accept','mini','data-user="'+name+'"'))+B('removefriend',I('close',15),'tool','data-user="'+name+'" title="Remove"')+'</div>').join('')||'<p>Your list is quiet. Add a player by handle or start a private game and send its link.</p>'}
 <a class="subtle" href="#games">Check game invitations</a>`)
}
function privacy(){
 modal('Privacy Notice',privacyText+'<h3>Research participation</h3>'+researchText+`



 ${me.member&&me.user?B('chatOff',me.chatOff?'Enable match chat':'Disable match chat','wide')+B('consent',me.user.consent?'Withdraw research consent':'Opt in to research','primary wide'):'<p>Guest play is excluded from research.</p>'}`)
}
function help(){
 modal('Field guide',`<p>Win by checkmate. Thin lines connect friendly pieces. Dashed lines lead to gold. Select a piece to trace a shortest supply path in green. A solid target is a quiet move, a ring indicates an occupied destination.</p>
 <p><b>Board notes</b> Right-drag to draw an arrow or right-click to mark a square. On touch, turn on Annotate and drag or tap. Repeat a mark to erase it. Shift gives green, Ctrl red and Alt blue. Clear removes all marks. Notes are private and disappear when the position changes.</p>
 <div class="guideList">${[[8,'Golden Knight','Either side may jump it to an empty square. It blocks lines, never attacks and powers pieces a knight jump away.'],[7,'General','Moves as a knight. Under active attack it can swap with gold.'],[5,'Queen','Slides up to three squares straight or two diagonally.'],[1,'Pawn','Can step back quietly. Captures forward and promotes to a queen.']].map(([n,title,t])=>'<div>'+piece(n)+'<p><b>'+title+'</b> '+t+'</p></div>').join('')}</div>
 ${here().rights==null?'<p>This game uses v0.4, before castling.</p>':'<p><b>Castling</b> Move your king from e to g or c. The rook crosses to f or d. Neither may have moved. All three squares between them must be vacant. Your king cannot start in check, cross an attacked square or land in check.</p>'}
 <p>Supplied pieces can capture and check. A disconnected piece has one turn of reserve, marked amber. A broken ring means quiet moves only, except an eligible General swap. Three identical full positions draw automatically.</p><a class="primary wide" href="#learn">Read the rules</a>`)
}
const formText=(name,label,field,submit)=>modal(label,'<form id="'+name+'">'+field+'<button class="primary wide">'+submit+'</button></form>')
async function accountPage(){
 const r=await api('stats'+(part?'?name='+encodeURIComponent(part):''));if(page!=='profile')return
 const u=r.profile,s=r.stats,own=r.own
 if(own)me.user.premium=u.premium
 const pct=(a,b)=>b?Math.round(a*100/b)+'%':'—'
 const cells=items=>'<div class="metrics">'+items.map(([k,v])=>'<div><b>'+v+'</b><span>'+k+'</span></div>').join('')+'</div>'
 const scores=r.history.map(h=>h.old+h.delta)
 let chart=''
 if(scores.length){
  scores.unshift(r.history[0].old)
  let min=Math.min(...scores)-10,d=Math.max(...scores)-min+10
  chart='<svg class="chart" viewBox="0 0 520 84" role="img" aria-label="Rating progression '+scores.join(', ')+'"><polyline fill="none" stroke="currentColor" stroke-width="2.3" points="'+scores.map((v,i)=>[10+500*i/(scores.length-1),78-72*(v-min)/d].join(',')).join(' ')+'"/></svg>'
 }
 const days=Object.keys(s.days).length
 main.innerHTML=`<article class="profile"><div class="profilehero">${scene()}${avatar(u.avatar)}<div><h1>${plans.name(u)}</h1><span>${u.name.startsWith('guest_')?'Browser guest':u.rated?u.rating+' Elo'+(u.rated<10?' · provisional':'') :u.rating+' Elo · provisional'}</span>${u.premium?plans.badge:''}${u.founder?'<small class="founder">Founding Player</small>':''}</div></div>
 <div class="pad"><p>${esc(u.bio)||'Member since '+new Date(u.created).toLocaleDateString()}</p>
 ${own?'<div class="row">'+(me.member?B('edit','Edit profile')+B('friends','Friends'):me.canReturn?B('return','Return to profile'):'<a href="/signin-with-chatgpt?return_to=%2F" target="_top">Sign in to keep a profile</a>')+link('games','Game history')+'</div>':''}
 ${own&&!u.premium?plans.offer():''}
 <h2>At the board</h2><small>Last 100 completed games online and against bots</small>
 <div class="versus">${['human','computer'].map(f=>{const a=s.breakdown?.[f];return '<div><b>'+(f==='human'?'People':'Bots')+'</b><span>'+(a?a.wins+' W · '+a.losses+' L · '+a.draws+' D':'No games yet')+'</span></div>'}).join('')}</div>
 ${cells([['Games',s.games],['Wins',s.wins],['Draws',s.draws],['Losses',s.losses],['Win rate',pct(s.wins,s.games)],['Mean plies',s.games?Math.round(s.plies/s.games):'—']])}
 ${s.games?'<h2>How you play</h2>'+cells([['Gold jumps',s.jumps],['Swaps',s.swaps],['Reconnections',s.regained],['Supplied',pct(s.live,s.total)],['Largest cut',s.cut],['Repetitions',s.repeats]])+'<p>'+days+' active days · Longest game '+s.longest+' plies</p><h3>Time controls</h3>'+Object.entries(s.clocks).map(([k,v])=>'<p>'+esc(k)+' · '+v.wins+' wins in '+v.games+' games</p>').join(''):'<p>Your first completed online or computer game will start this record.</p>'}
 ${chart?'<h2>Rating over time</h2>'+chart+'<small>Last '+r.history.length+' rated games · includes pre-season history · provisional for the first ten games</small>':''}
 ${r.resets?.length?'<details><summary>Rating resets</summary>'+r.resets.map(x=>'<p>'+new Date(x.stamp).toLocaleDateString()+' · '+x.previous+' Elo after '+x.games+' rated games</p>').join('')+'</details>':''}
 ${r.matches.length?'<h2>Replay games</h2>'+r.matches.map(g=>'<a class="replayRow" href="#play/'+g.id+'"><span>'+new Date(g.updated).toLocaleDateString()+'</span><b>'+(g.mode==='bot'?'Bot · '+botFor(g).name:modeNames[g.mode])+'</b><span>'+g.result+(g.delta!=null?' · '+(g.delta>=0?'+':'')+g.delta:'')+'</span></a>').join(''):''}
 ${own?B('privacy','Privacy & consent','wide')+(me.member?'<a class="subtle" href="/signout-with-chatgpt?return_to=%2F" target="_top">Sign out</a>':''):''}</div></article>`
}
async function gameList(before=0){
 const [{games,more},pass]=await Promise.all([api('shelf?before='+before),api('review')])
 if(page!=='games')return
 if(me.user)me.user.premium=pass.premium
 const rows=games.map(g=>`<div class="shelfLine"><a class="game" href="#play/${g.id}">${I(g.mode==='bot'?'ai':g.mode==='local'?'friends':'online',23)}
 <div><b>${esc(g.name)}</b><small>${g.mode==='bot'&&g.rated?'Rated · ':''}${modeNames[g.mode]} · ${fmt(g.base,g.inc)} · ${g.n} plies</small></div><div><b>${g.invited?'Join invitation':g.phase==='live'?'In play':g.phase==='wait'?'Waiting':g.score}</b><small>${status(g.reason)||new Date(g.stamp).toLocaleDateString()}</small></div></a>${g.phase==='done'&&g.n?'<a class="reviewLink" href="#review/'+g.id+'">'+(pass.game===g.id&&!pass.premium?'Resume review':'Game Review')+' '+I('step',14)+'</a>':''}</div>`).join('')
 if(!before)main.innerHTML='<article class="reading shelf"><p class="kicker">Your archive</p><h1>Games</h1><div class="row">'+link('play','New game')+'</div>'+plans.summary(pass)+'<div id="records"></div></article>'
 $('#records').insertAdjacentHTML('beforeend',(rows||'<p>Every game you start will appear here. Return to an open table or replay a finished one.</p>')+(more?B('more','Older games','wide','data-before="'+games.at(-1).stamp+'"'):''))
}
async function admin(){
 const a=await api('admin')
 if(page!=='admin')return
 const n=a.games
 main.innerHTML=`<article class="reading ops"><p class="kicker">Owner · ${seasonTitle()} · ${a.config.rule} · configuration ${a.config.version}</p><h1>Operations</h1>
 <p>${a.players} registered · ${n.total} tables · ${n.done} completed · ${n.live} live</p>
 <p>${n.waiting} queued · ${n.paired} human pairings · ${n.fallback} bot fallbacks · ${a.errors} recent errors</p>
 ${plans.controls}
 <h2>Completed games</h2>
 <table><thead><tr><th>Opponent</th><th>Games</th><th>Win %</th><th>Draws</th><th>Plies</th></tr></thead><tbody>
 ${a.groups.map(g=>'<tr><td>'+(g.kind==='bot'?botFor(g).name+(g.policy?' · '+esc(g.policy):' · legacy'):g.kind==='local'?'Local':'Human')+(g.rated?' · rated':'')+'</td><td>'+g.n+'</td><td>'+Math.round(g.wins*100/g.n)+'%</td><td>'+g.draws+'</td><td>'+g.length.toFixed(1)+'</td></tr>').join('')}</tbody></table>
 <small>Wins for White in two-player games and the person against bots. Mean length ${(n.length||0).toFixed(1)} plies.</small>
 <p>${a.moves.map(x=>x.kind+' · '+(x.ms/1000).toFixed(2)+'s per move ('+x.n+')').join(' / ')}</p>
 <p>${a.reasons.map(r=>esc(r.reason)+' · '+r.n).join(' / ')}</p>
 <h3>Rating distribution</h3>${a.distribution.map(x=>'<div class="hist">'+x.low+'–'+(x.low+199)+'<meter max="'+a.players+'" value="'+x.n+'"></meter>'+x.n+'</div>').join('')}
 <h2>Find games</h2><form id="find" class="row"><input name="query" aria-label="Handle or game ID" placeholder="Handle or game ID"><button>Search</button></form><section id="results"></section>
 <details><summary>Matchmaking & server diagnostics</summary>
 <form id="config"><label class="check"><input name="online" type="checkbox" ${a.config.online?'checked':''}>New online games</label><label class="check"><input name="rated" type="checkbox" ${a.config.rated?'checked':''}>Rated play</label><label>Fallback in seconds<input name="wait" type="number" min="5" max="90" required value="${a.config.wait}"></label><label>Max Elo gap · 0 for any<input name="spread" type="number" min="0" max="4000" required value="${a.config.spread}"></label><button>Save configuration</button></form><p>Check each server engine on a fresh board. No game is saved.</p><div class="row roster">${PROFILES.map(b=>B('probe',b.name,'mini','data-bot="'+b.id+'" data-budget="'+b.budget+'"')).join('')}</div><p id="probe"></p></details>
 <details><summary>Moderation & ratings</summary> <h2>Players</h2><form id="moderate"><input required name="name" placeholder="Handle">${choose('action',[['suspend','Suspend'],['restore','Restore'],['silence','Mute chat'],['unsilence','Restore chat'],['rename','Reset name and bio']],'suspend')}<button>Apply</button></form>
 <h3>Reset one player</h3><form id="reset"><input name="name" required placeholder="Handle"><input required name="confirm" placeholder="RESET handle"><button>Reset to 400</button></form>
 <h3>Bot Elo for future games</h3><form id="calibrate">${LADDER.map(b=>'<label>'+b.name+' · d'+(b.maxDepth||0)+' / q'+(b.q||0)+'<input type="number" name="'+b.name+'" min="100" max="4000" required value="'+a.config.bots[b.name]+'"></label>').join('')}<input required name="confirm" placeholder="CALIBRATE"><button>Set ratings</button></form></details>
 <details><summary>Season & founding players</summary><p>${a.founders} founding players · ${a.messages} messages within 24 h</p>
 <form id="founders"><label>Registered by (local time)<input required name="cutoff" type="datetime-local"></label><input name="confirm" required placeholder="AWARD"><button>Award permanently</button></form>
 <p>Starting a season resets every member to 400 Elo. Close public queues and finish rated games first. Earlier records stay available.</p>
 <form id="season"><input name="confirm" required placeholder="START ${a.config.season+1}"><button>Start season ${a.config.season+1}</button></form></details>
 <h2>Reports</h2>${a.reports.map(r=>'<p>'+(r.reportedName?'From '+esc(r.reportedName)+' · ':'')+esc(r.body)+' '+(r.done?'Closed':B('resolve','Resolve','mini','data-id="'+r.id+'"'))+'</p>').join('')||'No reports.'}
 <h2>Data</h2><p>Eligible games from the last 90 days only. Keep files private. Check ethics and permissions before any study.</p><div class="row">${B('research','JSON')}${B('research','CSV','','data-csv="1"')}${B('prune','Retention cleanup')}</div></article>`
 await plans.directory()
}
async function researchFile(csv,el){
 el.disabled=true
 try{
  const records=[]
  let next={}
  do{
   const page=await api('admin/export',next)
   records.push(...page.records);next=page.next
   el.textContent='Reading '+records.length
  }while(next)
  if(!records.length)return say('No eligible games.')
  if(!csv)return saveJson('Alyton-private.json',{format:'alyton-research/2',records})
  const keys=[...new Set(records.flatMap(Object.keys))]
  const quote=x=>'"'+String(typeof x==='object'?JSON.stringify(x):x??'').replaceAll('"','""')+'"'
  const data=[keys.join(','),...records.map(r=>keys.map(k=>quote(r[k])).join(','))].join('\r\n')
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'text/csv'}));a.download='Alyton-private.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }finally{el.disabled=false;el.textContent=csv?'CSV':'JSON'}
}
let demo=false
function demonstration(){
 const p=diagram('Ka1 Rg5 Bg7 ki9 *e5'),q=after(p,code('e5c6'))[0]
 $('#demo').innerHTML=board(demo?q:p,cell('g5'),false,'all',-1,-1,true)
 $('#explain').textContent=demo?'Both pieces have one last reserve.':'The golden jump from e5 feeds g5.'
 $('[data-do="demo"]').textContent=demo?'Restore position':'Move gold'
}
async function route(){
 const my=++epoch;clearTimeout(timer);stop();pop.close();input.reset()
 review?.stop();review=null;room.clear()
 ;[page,part='']=(location.hash.slice(1)||'home').split('/')
 if(!['home','play','learn','multiplayer','credits','about','games','profile','admin','ranks','review'].includes(page))page='home'
 selected=-1;offline=false;index=0;flip=false;record=replay([]);game=null;locked=false;pendingMove=null
 main.innerHTML='<p class="loading">Loading…</p>';nav();window.scrollTo(0,0)
 setTitle(({review:'Game Review',ranks:'Leaderboard',home:'Home',play:'Vs bot',learn:'Rules',multiplayer:'Multiplayer',games:'Games',profile:'Player',about:'Design',credits:'Credits',admin:'Operations'})[page]||'Alyton')
 try{
  if(page==='home')home()
  else if(page==='learn')main.innerHTML=rulesPage(me.rulesVideo)
  else if(page==='multiplayer')multiplayerPage()
  else if(page==='credits')main.innerHTML=credits()
  else if(page==='about'){main.innerHTML=about();demo=false;demonstration()}
  else if(page==='play'&&!part){if(!['bot','local'].includes(setup.mode))setup.mode='bot';flip=setup.color==='black'&&setup.mode!=='local';stage()}
  else if(!me.user){main.innerHTML='<article class="reading"><h1>Keep your games</h1>'+B('register','Choose a handle')+'</article>';register()}
  else if((page==='play'||page==='review')&&part){
   const data=await api('game?id='+encodeURIComponent(part)+(page==='play'?room.query():''))
   if(my!==epoch)return
   if(page==='review'){
    if(data.phase!=='done')throw Error('Finish the game before reviewing it.')
    if(!data.events.length)throw Error('This game ended before a move was played.')
    const selectedReview=requestReview===data.id
    requestReview=''
    const pass=await api('review',selectedReview?{id:data.id}:undefined)
    if(my!==epoch)return
    me.user.premium=pass.premium
    if(!pass.premium&&pass.game!==data.id){
     main.innerHTML=plans.gate(pass,data)
     if(pass.until>pass.now)timer=setTimeout(()=>{if(my===epoch)route()},pass.until-pass.now+100)
     return
    }
    game=data;record=replay(game.events,initial(game.rule));flip=game.mine===-1
    index=1
    review=startReview({game,record,B,esc,history,status,index:()=>index,seek:navigate,refresh:panel})
    stage();return
   }
   accept(data);if(data.id!==part)historyURL(data.id)
   timer=setTimeout(()=>poll(my),1000)
  }else if(page==='games')await gameList()
  else if(page==='ranks')await ranks()
  else if(page==='profile')await accountPage()
  else if(page==='admin'&&me.admin)await admin()
  else{page='home';nav();home()}
 }catch(e){if(my===epoch)main.innerHTML='<article class="reading"><h1>Table unavailable</h1><p>'+esc(e.message)+'</p>'+B('retry','Try again')+' <a href="#play">New game</a></article>'}
}
async function action(el){
 const a=el.dataset.do,d=el.dataset
 if(a==='visit'||a==='return'){await api('visitor',{guest:a==='visit'});pop.close();await boot();return}
 if(a.startsWith('chat')){if(pop.open)pop.close();return room.action(a,d)}
 if(a==='premium')return plans.details()
 if(a==='checkout')return plans.buy(el)
 if(a==='membership')return plans.change(el)
 if(a==='unlockReview'){requestReview=part;return route()}
 if(a.startsWith('review'))return review?.handle(a,d)
 if(a==='login')return signIn()
 if(a==='terms')return modal('Terms of Service',termsText)
 if(a==='ranking')return ranks(+d.offset)
 if(a==='queueClock'){queueClocks.has(d.clock)?queueClocks.delete(d.clock):queueClocks.add(d.clock);multiplayerPage();return}
 if(a==='queueMode'){queueRated=d.value==='true';multiplayerPage();return}
 if(a==='queue')return enterQueue()
 if(a==='invite')return enterQueue(true)
 if(a==='thinkAgain'){botError=false;compute();return}
 if(a==='probe'){
  const out=$('#probe');out.textContent='Testing…'
  try{const r=await api('admin/probe',{budget:+d.budget,botId:d.bot});out.textContent=r.bot+' passed · '+(r.depth?'depth '+r.depth+' · '+r.nodes+' nodes · '+r.ms+' ms':r.selection==='softmax'?'weighted move':'random legal move')}catch{out.textContent='Server test failed. Check hosting limits before enabling rated play.'}
  return
 }
 if(a==='mode'){
  if(!['bot','local'].includes(d.mode))return;setup.mode=d.mode;setup.target='';flip=setup.color==='black'&&!['casual','local'].includes(setup.mode);panel();renderBoard()
 }else if(a==='pick'){
  setup[d.field]=d.field==='budget'?+d.value:d.value
  if(setup.budget===8000)setup.rated=false
  if(d.field==='color')flip=d.value==='black'
  if(d.field==='mode'&&d.value==='rated'&&setup.clock==='0')setup.clock='300'
  panel();renderBoard()
 }else if(a==='start')await startGame()
 else if(a==='close')pop.close()
 else if(a==='retry')await boot()
 else if(a==='style')appearance()
 else if(a==='skin'){customize('theme',d.k);appearance()}
 else if(a==='help')help()
 else if(a==='flip'){input.cancel();flip=!flip;renderBoard()}
 else if(a==='sound'){customize('sound',prefs.sound==='off'?'wood':'off');note();say('Sound · '+prefs.sound)}
 else if(a==='links')customize('links',prefs.links==='off'?'all':'off')
 else if(a==='annotate')input.toggle()
 else if(a==='erase')input.clear()
 else if(a==='profile'){if(location.hash==='#profile')await route();else location.hash='profile'}
 else if(a==='friends')await friends()

 else if(['next','prev','first','last','seek'].includes(a))navigate(({next:index+1,prev:index-1,first:0,last:record.events.length,seek:+d.to})[a])
 else if(a==='demo'){demo=!demo;demonstration()}
 else if(a==='share'){
  try{await navigator.clipboard.writeText(location.href);say('Game link copied.')}
  catch{modal('Game link','<input readonly value="'+esc(location.href)+'">');$('dialog input').select()}
 }
 else if(['resign','agree','cancel','offer'].includes(a))modal(({resign:'Resign this game?',cancel:'Close this table?',agree:'Both players agree?',offer:'Offer a draw?'})[a],B('confirm','Confirm','primary wide','data-op="'+a+'"')+B('close','Go back','wide'))
 else if(a==='confirm'){pop.close();await act(d.op)}
 else if(['join','accept','decline','rematch'].includes(a))await act(a)
 else if(a==='export')saveJson('Alyton-game.json',{rule:game?.rule||RULE,start:'standard',moves:record.events.map(e=>uci(e.m)),events:record.events,score:game?.result,reason:game?.reason||record.end})
 else if(a==='register')register()
 else if(a==='privacy')privacy()
 else if(a==='report')formText('report','Report an issue','<label>Include a handle or game link if relevant. Please leave out personal details.<textarea required maxlength="800" name="text"></textarea></label>','Send privately')
 else if(a==='consent'){await api('consent',{allow:!me.user.consent});me=await api('me');pop.close();say(me.user.consent?'Research enabled for future games.':'Research consent withdrawn.')}
 else if(a==='edit')editProfile()
 else if(a==='avatar'){pic=d.pic;$('.portrait .avatar').outerHTML=avatar(pic)}
 else if(a==='delete')formText('delete','Delete your account?','<p>This permanently removes your profile and solo games. Opponents keep anonymized shared games.</p><label>Type '+esc(me.user.name)+'<input name="confirm" required></label>','Delete permanently')
 else if(a==='acceptfriend'||a==='removefriend'){await api('friend',{op:a==='acceptfriend'?'accept':'remove',name:d.user});await friends()}
 else if(a==='challenge'){pop.close();await enterQueue(true,d.user)}
 else if(a==='more'){await gameList(+d.before);el.remove()}
 else if(a==='resolve'){await api('admin/close',{id:d.id});await admin()}
 else if(a==='prune'){if(!confirm('Permanently clear expired guest records, reports and stale invitations?'))return;await api('admin/prune',{});say('Cleanup complete.')}
 else if(a==='research')await researchFile(!!d.csv,el)
}
document.addEventListener('submit',async e=>{
 e.preventDefault();let f=e.target,d=Object.fromEntries(new FormData(f)),id=f.id
 try{
  if(id==='members')return await plans.directory()
  if(id==='chatSend')return await room.send(f)
  if(id==='founders'||id==='season'){
   if(id==='founders')d.cutoff=new Date(d.cutoff).getTime()
   const result=await api('admin/'+id,d)
   me=await api('me');await admin();say(id==='founders'?result.awarded+' awards granted.':'Season '+result.season+' started.');return
  }
  if(id==='friend'){await api('friend',d);await friends();return}
  if(id==='find'){
   const {rows,history}=await api('admin/find',d)
   $('#results').innerHTML=(history.length?'<h3>Rating progression</h3><p>'+history.map(h=>h.old+h.delta).join(' → ')+'</p>':'')+(rows.map(g=>'<p>'+esc(g.host||'Former player')+' · '+esc(g.mode==='bot'?botFor(g).name:g.opponent||g.mode)+' · '+(g.result||g.phase)+' · '+g.plies+' plies · '+esc(g.reason)+'<br><small>'+esc(g.id)+'</small></p>').join('')||'<p>No matches.</p>');return
  }
  if(id==='reset'||id==='calibrate'){
   if(id==='calibrate')for(const b of LADDER)d[b.name]=+d[b.name]
   await api('admin/'+id,d);me=await api('me');await admin();say('Rating settings updated.');return
  }
  if(id==='config'||id==='moderate'){await api('admin/'+(id==='config'?'configure':id),{...d,wait:+d.wait,spread:+d.spread,rated:!!d.rated,online:!!d.online});me=await api('me');await admin();return}
  if(id==='delete'){await api('delete',d);location.href='/signout-with-chatgpt?return_to=%2F';return}
  if(id==='report'){await api('report',d);pop.close();say('Report sent. Thank you.');return}
  if(id==='edit')await api('profile',{name:d.name,bio:d.bio,avatar:pic,hidden:!!d.hidden})
  if(id==='register')await api('register',{name:d.name,prefs,terms:!!d.terms,allow:!!d.allow})
  pop.close();await boot()
 }catch(err){failure(err)}
})
document.addEventListener('change',async e=>{
 const t=e.target,name=t.name
 try{
  if(t.hasAttribute('data-pref')){customize(name,t.value);if(name==='sound')note();return}
  if(name==='observe')setup.observe=t.checked
  if(name==='ratedBot'){setup.rated=t.checked;if(t.checked&&setup.clock==='0')setup.clock='300';panel()}
  if(name==='base'||name==='inc')setup[name]=Number(t.value)
  if(name==='upload'&&t.files[0]){
   let f=t.files[0]
   if(f.size>6000000||!['image/jpeg','image/webp','image/png'].includes(f.type))throw Error('Use a PNG, WebP or JPEG below 6 MB.')
   const bitmap=await createImageBitmap(f),canvas=document.createElement('canvas'),s=Math.min(bitmap.width,bitmap.height)
   canvas.width=canvas.height=144
   canvas.getContext('2d').drawImage(bitmap,(bitmap.width-s)/2,(bitmap.height-s)/2,s,s,0,0,144,144)
   bitmap.close();pic=canvas.toDataURL('image/jpeg',.84);$('.portrait .avatar').outerHTML=avatar(pic)
  }
 }catch(err){failure(err)}
})
const input=boardInput({
 canDrag(i){
  if(locked||!game||!isLive()||index!==record.events.length||botTurn()||online()&&game.mine!==here().s)return false
  return here().b[i]*here().s>0||i===here().r
 },
 select(i){selected=i;renderBoard(false,true)},
 drop(i,j){
  if(selected!==i||!selectedMoves(here(),i).includes(i*81+j))return false
  hit(j);return true
 }
})
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-do]'),sq=e.target.closest('#position [data-sq]')
 if(sq&&input.click(e,sq))return
 if(b)action(b).catch(failure)
 if(sq)hit(+sq.dataset.sq)
 const link=e.target.closest('a')
 if(link){
  if(link.hash?.startsWith('#review/')&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey)requestReview=link.hash.slice(8)
  pop.close()
 }
 if(e.target===pop&&e.clientX<pop.getBoundingClientRect().left)pop.close()
})
document.addEventListener('keydown',e=>{
 if(pop.open||['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))return
 if(e.key==='Escape')input.escape()
 if(game&&['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();navigate(index+(e.key==='ArrowRight'?1:-1))}
 if(e.key==='f'&&$('#table')){input.cancel();flip=!flip;renderBoard()}
})
async function boot(){
 try{me=await api('me');prefs={...settings,...me.user?.prefs};if(prefs.links==='focus')prefs.links='all';apply();await route()
  if(new URLSearchParams(location.search).get('premium')==='return'){
   window.history.replaceState(null,'',location.pathname+location.hash)
   if(!me.user?.premium){
    say('Checking your membership…')
    for(let i=0;i<5&&!me.user?.premium;i++){
     await new Promise(done=>setTimeout(done,1500))
     const status=await api('me')
     if(status.user?.id!==me.user?.id)break
     me=status
    }
    nav()
    if(page==='profile')await route()
   }
   say(me.user?.premium?'Premium is active. Enjoy unlimited reviews.':'Payment not confirmed yet. Check your profile before trying again.')
  }
 }
 catch(e){failure(e);main.innerHTML='<article class="reading"><h1>Connection interrupted</h1>'+B('retry','Try again')+'</article>'}
}
window.addEventListener('hashchange',route)
boot()
