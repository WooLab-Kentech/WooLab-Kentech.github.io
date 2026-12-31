import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {Script} from 'node:vm'
process.chdir(fileURLToPath(new URL('.', import.meta.url)))
const read = path => fs.readFileSync(path,'utf8')
const data = JSON.parse(read('default.json'))
const json = JSON.stringify(data).replaceAll('<','\\u003c').replace(/"\/figures\/([\w.-]+)"/g,(_,file)=>{
  const path='../figures/'+file
  const hash=createHash('sha256').update(fs.readFileSync(path)).digest('hex').slice(0,12)
  return JSON.stringify(path+'?v='+hash)
})
const html = read('public.html')
  .replace('/*LAYOUT*/',()=>read('layout.js'))
  .replace('__LAYOUT__','{}').replace('__ADMIN__','false')
  .replace('__DATA__',()=>json)
  .replace('<title>', '<meta name="robots" content="noindex,nofollow"><title>')
  .replace('</html>',()=>'<script>\n'+read('refresh.js')+'\n</script></html>')
for(const [,script] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) new Script(script)
const version=createHash('sha256').update(html).digest('hex').slice(0,16)
fs.writeFileSync('index.html',html.replace('PREVIEW_BUILD_ID',version))
console.log(version)
