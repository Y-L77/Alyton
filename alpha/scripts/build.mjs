import {readFileSync as read,writeFileSync as write,mkdirSync,copyFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const file=p=>read(p,'utf8').replaceAll('\r\n','\n')
const names=['index.html','style.css','app.js','room.js','membership.js','review.js','gestures.js','material.js','art.js','book.js','worker.js','icon.svg']
const assets=Object.fromEntries(names.map(n=>['/'+n,file('web/'+n)]))
for(const f of ['shared/rules','shared/bots','engine/aster','engine/policy','engine/baseline'])assets['/'+f+'.js']=file(f+'.js')
// Worker clocks may advance only after I/O. Yield without changing the engine's
// move ordering, iteration limits, evaluation or opening any client input path.
function cooperative(source){
 for(const [a,b] of [
  ['function search(', 'async function search('],
  ['function solve(', 'async function solve('],
  ['let res=solve(', 'let res=await solve('],
  ['const result=solve(', 'const result=await solve('],
  ['if(nodes>=limit', 'if(nodes && nodes%256===0)await new Promise(r=>setTimeout(r,1))\n  if(nodes>=limit']
 ]){
  if(!source.includes(a))throw Error('Review server engine adapter: '+a)
  source=source.replace(a,b)
 }
 return source
}
const code=['shared/rules','shared/bots','engine/aster','engine/policy','server/auth','server/game','server/season','server/access','server/billing','server/api','server/handler'].map(p=>p==='engine/aster'?cooperative(file(p+'.js')):file(p+'.js')).map(s=>s.replace(/^import .*$/gm,'').replace(/^export (?!default)/gm,'')).join('\n')
mkdirSync('dist/server',{recursive:true});mkdirSync('dist/.openai',{recursive:true})
copyFileSync('.openai/hosting.json','dist/.openai/hosting.json')
const review=file('engine/review.js').replace("from './aster.js'","from '/engine/aster.js'").replace("from '../shared/","from '/shared/")+'\n'+file('web/review-worker.js')
write('dist/server/index.js','const REVIEW_SOURCE='+JSON.stringify(review)+';\nconst ASSETS='+JSON.stringify(assets)+';\n'+code)
console.log('Alyton •',Object.keys(assets).length,'public resources packaged')
