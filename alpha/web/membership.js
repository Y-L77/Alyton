import {icon} from '/art.js'

export function membership({B,api,esc,modal,link,me,say}){
 const crown=icon('crown',17)
 const badge='<span class="premiumBadge">'+crown+' Premium</span>'
 const name=(u,label=u.name)=>u.premium?'<span class="goldName" title="Alyton Premium"><i aria-label="Premium">'+crown+'</i><span>'+esc(label)+'</span></span>':esc(label)
 const offer=()=>B('premium',crown+(me().checkout?' Buy Premium':' Explore Premium'),'link premiumOffer')
 const time=p=>{
  const now=new Date(),next=new Date(Math.ceil((now.getTime()+Math.max(0,p.until-p.now))/60000)*60000)
  return next.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})+(now.toDateString()!==next.toDateString()?' tomorrow':'')
 }
 function details(){
  const {user,member,checkout}=me()
  const next=user?.premium?'<b>Your membership is active.</b>':
   !checkout?'<strong>Checkout opens soon.</strong>':
   !member?B('login','Sign in to buy Premium','primary wide'):
   !user?B('register','Choose a handle','primary wide'):
   '<p>One payment for this account. See the price and currency on Stripe before you pay.</p>'+B('checkout','Buy Premium','primary wide')
  modal('Alyton Premium','<div class="premiumPitch">'+name({premium:true},member&&user?user.name:'Golden Knight')+
   '<h3>Unlimited Game Review</h3><p>Explore every game with deep analysis and alternative lines. Free players can review one game every four hours.</p>'+
   '<h3>Golden nameplate</h3><p>Wear a crown on your profile, in matches and on the leaderboard. Hidden profiles keep the badge private.</p>'+
   next+'</div>')
 }
 async function buy(btn){
  btn.disabled=true
  try{
   const {url}=await api('checkout',{})
   if(new URL(url).origin!=='https://checkout.stripe.com')throw Error('Checkout unavailable.')
   window.location.assign(url)
  }finally{btn.disabled=false}
 }
 function summary(p){
  return '<div class="passNote">'+(p.premium?badge+'<span>Unlimited reviews</span>':
   '<span>'+(p.game?'Next free review at '+time(p):'One free Game Review every 4 hours')+'</span>'+offer())+'</div>'
 }
 function gate(p,g){
  const another=p.game&&p.game!==g.id
  return '<article class="reading entryReview"><p class="kicker">Game Review</p><h1>'+
   (another?'Next review at '+time(p):'Review this game?')+'</h1><p>'+
   (another?'You can still explore the game you chose, including deep analysis.':'One free game every four hours. You can reopen this review during that time.')+'</p>'+
   (another?'<a class="primary wide" href="#review/'+p.game+'">Resume review</a>':B('unlockReview','Start free review','primary wide'))+
   '<div class="entryOptions">'+link('play/'+g.id,'Replay this game')+link('games','My games')+'</div>'+offer()+'</article>'
 }
 let serial=0
 async function directory(){
  const root=document.getElementById('memberResults'),field=document.querySelector('#members input')
  if(!field||!root)return
  const ticket=++serial
  const {players,more}=await api('admin/players',{query:field.value.trim()})
  if(ticket!==serial||!root.isConnected)return
  root.innerHTML=players.map(p=>'<div class="memberRow"><div><b>'+esc(p.name)+'</b> '+(p.premium?badge:'')+
   '<small>'+p.rating+' Elo · '+p.rated+' rated'+(p.suspended?' · Suspended':p.hidden?' · Hidden':'')+'</small></div>'+
   B('membership',p.premium?'Remove Premium':'Give Premium','mini','data-name="'+esc(p.name)+'" data-selection="'+p.selection+'" data-enable="'+(!p.premium)+'"')+'</div>').join('')+
   (more?'<small>Showing 12 players. Search to narrow the list.</small>':'')||'<p>No registered player found.</p>'
 }
 async function change(btn){
  const {name,selection,enable}=btn.dataset,enabled=enable==='true'
  if(!confirm((enabled?'Give unlimited Game Review to ':'Remove Premium from ')+name+'?'))return
  btn.disabled=true
  try{
   await api('admin/premium',{name,selection,enabled})
   if(me().user?.name===name)me().user.premium=enabled
   await directory()
   say(name+(enabled?' now has Premium.':' now has the free plan.'))
  }finally{btn.disabled=false}
 }
 const controls='<section class="members"><h2>Players & Premium</h2><form id="members"><input type="search" name="query" placeholder="Search by username" aria-label="Find a player" maxlength="20"><button>Search</button></form><div id="memberResults" aria-live="polite"></div></section>'
 return {name,buy,badge,offer,summary,gate,details,directory,change,controls}
}
