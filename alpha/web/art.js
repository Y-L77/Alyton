const icons={
 annotate:'M4 20l1-5L17 3a2 2 0 0 1 3 3L8 19l-4 1ZM14 6l4 4M12 20h9',
 play:'M7 4l13 8-13 8Z',learn:'M2 5q4-2 10 1 6-3 10-1v14q-5-2-10 1-5-3-10-1ZM12 6v14',
 study:'M4 19V8m5 11V4m6 15v-7m5 7v-9M3 20h18',star:'M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5ZM20 2v4m-2-2h4',
 friends:'M9 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M2 21v-2q0-4 7-4t7 4v2M16 5a3 3 0 0 1 0 6m2 4q4 0 4 5',
 person:'M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 1 0 0 9M4 21q0-6 8-6t8 6',
 close:'M5 5l14 14M19 5 5 19',theme:'M12 3a9 9 0 1 0 0 18q2 0 1-3t3-3q6 1 5-5-1-7-9-7ZM7 12v.2M10 8v.2M15 8v.2M17 11v.2',
 speaker:'M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8m3-11q7 7 0 14',mute:'M3 9h4l5-5v16l-5-5H3ZM16 9l6 6m-6 0 6-6',
 links:'M6 7a2.6 2.6 0 1 0 0-.1M13 19a2.6 2.6 0 1 0 .1 0M22 5a2.6 2.6 0 1 0 0 .1M6 7l11-2M5 9l4 8m3 0 6-10',
 turn:'M5 9a8 8 0 0 1 14-3l2 3m-5 0h5V4M19 15A8 8 0 0 1 5 18l-2-3m5 0H3v5',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 7v6l3 1.5',
 online:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 3q8 9 0 18-8-9 0-18M3 12h18',
 invite:'M9 14l6-6M8 8l3-3q5-5 9-1t-1 9l-2 2M7 10l-3 3q-4 4 0 7t8-1l2-2',
 ai:'M9 4h6l4 4v10l-4 3H9l-4-3V8ZM9 10v3m6-3v3M2 10v5m20-5v5M12 4V1',
 flag:'M5 22V4q4-4 9-1t7 0v11q-3 3-8 0t-8 1',
 info:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 11v5m0-9v.5',
 list:'M5 6h.1M9 6h11M5 12h.1M9 12h11M5 18h.1M9 18h11',
 book:'M5 3h15v18H5q-2 0-2-2V5q0-2 2-2Zm0 14h15M7 3v14m4-9h5',
 crown:'M3 6l5 5 4-8 4 8 5-5-2 12H5ZM6 21h12',
 eye:'M2 12q10-15 20 0-10 15-20 0Zm13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
 save:'M12 3v12M6 10l6 6 6-6M4 16v5h16v-5',
 pin:'M12 22s-7-8-7-13a7 7 0 1 1 14 0q0 5-7 13ZM14 9a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 step:'M8 5l7 7-7 7',prev:'M16 5l-7 7 7 7',first:'M18 5l-7 7 7 7M6 5v14',last:'M6 5l7 7-7 7M18 5v14',
 plus:'M12 4v16M4 12h16',check:'M4 12l5 5L20 6', gear:'M4 6h7m4 0h5M4 18h3m4 0h9M4 12h11m4 0h1M11 4v4h4V4ZM7 16v4h4v-4ZM15 10v4h4v-4Z'
}
export function icon(n,size=20){return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[n]+'"/></svg>'}
const horse='M12 47C16 38 31 35 30 23L18 33Q14 37 8 30L16 18L23 14L21 6L30 11Q46 12 48 47Z'
const foot='<path d="M10 46Q9 46 8 52H52Q51 46 49 46Z"/>'
const orb=(x,y,r)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'"/>'
const ink=d=>'<path d="'+d+'" fill="none" stroke="var(--etch)" stroke-width="2"/>'
const horseArt='<path d="'+horse+'"/>'+ink('M33 16Q45 24 42 41M14 26l5 5M31 29Q29 38 21 42')+'<path fill="var(--etch)" stroke="none" d="M19 21l6-2-3 4Z"/>'+foot
const shape=['',
 '<path d="M16 46C15 40 25 38 25 29C15 23 19 11 30 11C41 11 45 23 35 29C35 38 45 40 44 46Z"/><path d="M14 46Q12 46 12 52H48Q48 46 46 46Z"/>'+ink('M23 31Q30 33 37 31'),
 horseArt,
 '<path d="M17 44Q24 41 25 34C10 25 26 16 30 10C34 16 50 25 35 34Q36 41 43 44L46 48H14Z"/>'+orb(30,9,3.5)+ink('M35 17l-8 9M22 33Q30 35 38 33M23 37H37')+foot,
 '<path d="M13 46L18 40V23L13 19V9H20V15H26V9H34V15H40V9H47V19L42 23V40L47 46Z"/>'+ink('M18 23H42M18 39H42M19 20H41')+foot,
 '<path d="M16 46L19 39L10 16L23 26L30 10L37 26L50 16L41 39L44 46Z"/>'+orb(9,15,3.5)+orb(30,9,3.5)+orb(51,15,3.5)+ink('M19 39Q30 36 41 39M18 34Q30 31 42 34M24 15l-2-2m14 2 2-2')+foot,
 '<path d="M27 17V12H22V7H27V3H33V7H38V12H33V17Q38 20 38 23Q50 16 51 27C52 33 45 36 42 40L45 46H15L18 40C15 36 8 33 9 27Q10 16 22 23Q22 20 27 17Z"/>'+ink('M22 23Q23 29 30 34Q37 29 38 23M17 38Q30 33 43 38M17 42Q30 37 43 42')+foot,
 // Mounted General. A helmet, trailing pennant, bent knee and bridle distinguish the rider.
 '<path d="M34 9Q39 1 50 6L56 4L53 12Q45 8 38 14Z" fill="var(--trim)"/><path d="M32 16L34 9L41 11L40 18L48 28L44 36L26 29L28 21Z"/><path d="M29 11L32 5Q39 1 42 9L43 14L34 12L29 14Z"/>'+ink('M35 18L26 26L18 25M36 14H33')+'<path d="M8 46L17 34L20 27L12 34L5 29L13 20L14 14L21 19Q29 19 31 29L43 27Q52 27 51 38L54 46Z"/>'+ink('M23 23Q30 37 14 39M15 23h1M46 33l-3 9M10 27l4 4')+'<path d="M37 26L29 32L35 42H41L37 34L44 29"/>'+foot
]
export function piece(n){
 const a=Math.abs(n)
 return '<svg class="piece '+(a===8?'gold':n<0?'dark':'pale')+'" viewBox="0 0 60 60" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">'+(a===8?horseArt+'<path d="M43 2L45.6 10L53 12L45.6 15L43 23L40 15L33 12L40 10Z" fill="#fff3b7" stroke-width="1.6"/>':shape[a])+'</svg>'
}
export function logo(){
 return '<svg class="crest" aria-hidden="true" viewBox="0 0 58 58"><path fill="currentColor" d="M6 46Q28 38 28 22L17 33L8 29L15 18L22 14L20 6L30 11Q47 13 49 46H36L41 39H23L33 32Q20 39 6 46M9 51L13 47H49L51 51Z"/><path fill="var(--shell)" d="M17 22L24 18L21 23Z"/><path fill="currentColor" d="M45 0L48 8L55 11L48 14L45 22L42 14L35 11L42 8Z"/></svg>'
}
export function scene(wide=false){
 let seed=101
 const noise=()=>((seed=Math.imul(48271,seed)>>>0)/4294967296)
 const path=(d,c,opacity=1)=>'<path d="'+d+'" fill="'+c+'" opacity="'+opacity+'"/>'
 let sky='<svg aria-hidden="true" class="landscape" preserveAspectRatio="xMidYMid slice" viewBox="0 0 480 176">'
 for(let i=0;i<160;i++)sky+='<circle cx="'+noise()*480+'" cy="'+noise()*108+'" r="'+(.17+noise()*1.05)+'" fill="#fff8de" opacity="'+(.25+noise()*.63)+'"/>'
 sky+='<g fill="#ffdaa1"><circle cx="348" cy="63" r="54" opacity=".06"/><circle cx="348" cy="63" r="46" opacity=".12"/><circle cx="348" cy="63" r="37" /></g>'
 for(let i=0;i<22;i++){
  const x=100+noise()*340,y=57+noise()*59,w=noise()*95
  sky+=path('M'+x+' '+y+'q'+w*.7+' -4 '+w+' 0l-39 1Z','#dfafba',.4)
 }
 function ridge(pts,color,detail){
  let d='M0 180',marks=''
  for(let i=1;i<pts.length;i++){
   const [x,y]=pts[i-1], [xx,yy]=pts[i]
   for(let a=x;a<xx;a+=1.4){
    const h=y+(yy-y)*(a-x)/(xx-x)+Math.sin(a*.36)*.8+Math.sin(a*.14)*1.6+noise()*2.7
    d+='L'+a.toFixed(1)+' '+h.toFixed(1)
    if(detail&&noise()<.18)marks+=path('M'+a+' '+(h-1)+'l-'+(noise()*14)+' '+(noise()*24+5)+' 14 -10Z','#fce7dd',.09)
   }
  }
  return path(d+'L483 182Z',color)+marks
 }
 sky+=ridge([[0,90],[94,107],[146,80],[166,92],[190,88],[215,100],[239,80],[257,85],[295,52],[335,92],[374,78],[411,97],[480,75]],'#8b819e',true)
 sky+=path('M261 84L295 52L315 74L301 65L304 76L295 62L286 76L287 66Z','#ffe7d3',.86)
 sky+=ridge([[0,96],[48,107],[98,102],[181,130],[205,107],[230,96],[261,114],[280,105],[314,122],[360,89],[374,100],[405,75],[480,104]],'#535673',true)
 sky+=path('M0 126L480 117V180H0Z','#8a829e')
 for(let i=0;i<95;i++){
  let x=noise()*480,y=123+noise()*53
  sky+=path('M'+x+' '+y+'h'+(noise()*45)+'l-13 1Z',Math.abs(x-333)<37?'#ffddad':'#c4b3b5',.65)
 }
 sky+=ridge([[0,76],[66,101],[156,127],[260,141],[320,175],[367,137],[402,130],[480,84]],'#343952')
 function tree(x,y,h){
  let a='M'+x+' '+(y-h)
  for(let i=1;i<10;i++){
   const w=h*.016*i
   a+='L'+(x-w)+' '+(y-h+h*i/10)+'l'+w*.56+' -2'
  }
  a+='L'+x+' '+y
  for(let i=9;i>0;i--){
   const w=h*.017*i
   a+='L'+(x+w)+' '+(y-h+h*i/10)+'l-'+w*.56+' -2'
  }
  return path(a+'Z','#20243a')
 }
 for(let i=0;i<130;i++){
  let x=noise()*490,h=Math.min(189,98+Math.min(x*.31,(490-x)*.49))
  sky+=tree(x,h,7+noise()*32)
 }
 sky+=path('M0 87Q77 120 125 126T259 176H0ZM320 176L440 122L480 100V176Z','#1b2034')
 for(let x of [28,190,424,449,462,475])sky+=tree(x,x>250?158:151,x>250?54+noise()*80:49)
 for(let [x,y] of [[317,47],[375,49],[391,38],[366,62]])sky+=path('M'+x+' '+y+'q6 0 7 3q2 -6 10 -6q-7 3-9 9Z','#302b43')
 sky+='<g transform="translate(407 101)" fill="#1b2034"><path d="M0 39V3H4V39H23V3H27V39ZM-4 8H31V12H-4ZM-9 -5Q13 0 36 -5L34 1Q13 6 -7 1ZM12 0H15V10H12Z"/></g>'
 return sky+'</svg>'
}
export function avatar(v='moon'){
 if(v.startsWith('data:image/jpeg;base64,'))return '<img class="avatar" src="'+v+'" alt="">'
 return '<span class="avatar '+v+'">'+(v==='moon'?'<svg width="26" height="26" viewBox="0 0 32 32"><path d="M21 4A12 12 0 1 0 28 22A13 13 0 0 1 21 4Z" fill="currentColor"/><path d="M23 7l1 4 4 1-4 1-1 4-1-4-4-1 4-1Z" fill="currentColor"/></svg>':v==='crane'?logo():v==='rook'?piece(4):v==='blossom'?'✿':v==='fox'?'狐':icon('links'))+'</span>'
}
