export function chatRoom({api,esc,B,say,me,current}){
 let rows=[],room='',muted=false,open=false,anchor='',unread=0
 const target=()=>document.getElementById('matchRoom')
 const eligible=g=>!!g?.mine&&!!me().member&&['private','rated','casual'].includes(g.mode)&&['live','done'].includes(g.phase)
 const last=()=>rows.at(-1)?.seq||0
 const storage=()=> 'alyton.mute.'+me().user.id+'.'+room
 function render(g,messages=[]){
  const box=target()
  if(!box)return
  if(!eligible(g)){box.replaceChildren();return}
  if(room!==g.id){
   room=g.id;rows=[];unread=0;open=false;muted=false
   try{muted=sessionStorage.getItem(storage())==='1'}catch{}
  }
  const off=me().chatOff,silenced=me().silenced
  if(off||muted){rows=[];unread=0}
  else for(const m of messages){
   if(m.seq<=last())continue
   if(!m.mine&&!open)unread++
   rows.push(m)
  }
  rows=rows.filter(x=>Date.now()-x.stamp<86400000).slice(-40)
  const next=[room,g.phase,off,muted,open,silenced].join('/')
  if(next!==anchor||!box.firstChild){
   anchor=next
   box.innerHTML=B('chatOpen','','roomToggle','aria-expanded="'+open+'"')+(open?
    '<div class="roomBody"><div class="roomOptions">'+(!off?B('chatMute',muted?'Unmute':'Mute','link'):'')+
    B('chatOff',off?'Enable chat':'Disable all chat','link')+'</div>'+
    (off||muted?'<p>'+(off?'Chat is off for your account.':'Muted for this game.')+'</p>':
     '<div class="chatLog" role="log" aria-label="Private match chat"></div>'+
     (g.phase==='done'?'<p>Game finished · read only</p>':silenced?'<p>Sending is restricted.</p>':
      '<form id="chatSend"><input name="text" maxlength="240" placeholder="Message your opponent" aria-label="Message your opponent" autocomplete="off" required><button>Send</button></form>'))+
      '<small>Players only · 24 h. Reporting shares that message with the owner.</small></div>':'')
  }
  box.querySelector('.roomToggle').textContent=(open?'− ':'+ ')+'Match chat'+(off?' · off':muted?' · muted':unread?' · '+unread+' new':'')
  const log=box.querySelector('.chatLog')
  if(log&&log.dataset.state!==last()+'/'+rows.length){
   log.dataset.state=last()+'/'+rows.length
   log.innerHTML=rows.map(m=>'<div><b>'+esc(m.mine?'You':g.players[g.mine===1?1:0].name)+'</b> <time>'+new Date(m.stamp).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})+'</time>'+
    (!m.mine?B('chatReport','Report','link','data-seq="'+m.seq+'"'):'')+'<p>'+esc(m.body)+'</p></div>').join('')||'<p>No messages yet.</p>'
   log.scrollTop=log.scrollHeight
  }
 }
 async function send(f){
  const g=current(),text=f.elements.text.value
  if(!text.trim()||f.elements.text.disabled)return
  f.elements.text.disabled=true
  try{
   const data=await api('chat',{op:'send',id:g.id,text,after:last()})
   if(current()?.id===g.id){f.reset();render(current(),data.messages)}
  }finally{f.elements.text.disabled=false;if(f.isConnected)f.elements.text.focus()}
 }
 async function action(op,d){
  const g=current()
  if(op==='chatOff'){
   const res=await api('chat',{op:'preference',off:!me().chatOff})
   me().chatOff=res.off
   say(res.off?'Match chat disabled.':'Match chat enabled.')
   if(!g)return
  }else if(op==='chatOpen'){open=!open;unread=0}
  else if(op==='chatMute'){
   muted=!muted
   try{sessionStorage.setItem(storage(),muted?'1':'0')}catch{}
  }else if(op==='chatReport'){
   if(!confirm('Send this message to the owner for moderation?'))return
   await api('chat',{op:'report',id:g.id,seq:Number(d.seq)})
   say('Message reported.');return
  }
  if(current()?.id!==g?.id)return
  render(g)
  if(!me().chatOff&&!muted&&open&&!rows.length){
   const data=await api('game?id='+g.id+'&rev='+g.rev+'&chat=0')
   if(current()?.id===g.id)render(current(),data.messages)
  }
 }
 return {render,action,send,query:()=>me().chatOff||muted?'':'&chat='+last(),
  clear(){rows=[];room=anchor='';muted=open=false;unread=0}}
}
