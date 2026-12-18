import {readFileSync as read,writeFileSync as write,mkdirSync,copyFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const file=p=>read(p,'utf8').replaceAll('\r\n','\n')
const names=['index.html','style.css','app.js','gestures.js','art.js','book.js','worker.js','icon.svg']
const assets=Object.fromEntries(names.map(n=>['/'+n,file('web/'+n)]))
for(const f of ['shared/rules','shared/bots','engine/aster','engine/baseline'])assets['/'+f+'.js']=file(f+'.js')
const code=['shared/rules','shared/bots','server/auth','server/game','server/api','server/handler'].map(p=>file(p+'.js').replace(/^import .*$/gm,'').replace(/^export (?!default)/gm,'')).join('\n')
mkdirSync('dist/server',{recursive:true});mkdirSync('dist/.openai',{recursive:true})
copyFileSync('.openai/hosting.json','dist/.openai/hosting.json')
write('dist/server/index.js','const ASSETS='+JSON.stringify(assets)+';\n'+code)
console.log('Alyton •',Object.keys(assets).length,'public resources packaged')
