import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {Script} from 'node:vm'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const preview=process.argv.includes('--preview')
const read=p=>fs.readFileSync(p,'utf8')
const hash=value=>createHash('sha256').update(value).digest('hex').slice(0,16)
const data=JSON.parse(read('content/site.json'))
const json=JSON.stringify(data).replaceAll('<','\\u003c').replace(/"\/figures\/([\w.-]+)"/g,(_,file)=>{
  const path='./figures/'+file
  const digest=hash(fs.readFileSync(path))
  return JSON.stringify(preview?path+'?v='+digest:path)
})
let html=read('src/public.html').replace('/*LAYOUT*/',()=>read('src/layout.js'))
  .replace('__LAYOUT__','{}').replace('__ADMIN__','false').replace('__DATA__',()=>json)
if(preview){
  html=html.replace('<title>', '<meta name="robots" content="noindex,nofollow"><title>')
    .replace('</html>',()=>'<script>\n'+read('scripts/refresh.js')+'\n</script></html>')
  html=html.replace('PREVIEW_BUILD_ID',hash(html))
}
for(const [,code] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) new Script(code)
fs.rmSync('dist',{recursive:true,force:true})
fs.mkdirSync('dist')
fs.cpSync('figures','dist/figures',{recursive:true})
fs.writeFileSync('dist/index.html',html)
console.log(preview?'preview':'official',hash(html))
