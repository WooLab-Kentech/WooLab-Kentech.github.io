import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {Script} from 'node:vm'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const preview=process.argv.includes('--preview')
const read=p=>fs.readFileSync(p,'utf8')
const hash=value=>createHash('sha256').update(value).digest('hex').slice(0,16)
const data=JSON.parse(read('content/site.json'))
const design=data.layout||{}
delete data.layout
for(const block of Object.values(design)){
 if(block.href&&!/^(?:https?:\/\/|mailto:|tel:|#|\/(?!\/))[^\s<>"\\]+$/i.test(block.href))throw Error('Invalid link')
}
const safe=x=>JSON.stringify(x).replaceAll('<','\\u003c')
const json=JSON.stringify(data).replaceAll('<','\\u003c').replace(/"\/figures\/([\w.-]+)"/g,(_,file)=>{
  const path='./figures/'+file
  const digest=hash(fs.readFileSync(path))
  return JSON.stringify(preview?path+'?v='+digest:path)
})
let html=read('src/public.html').replace('/*LAYOUT*/',()=>read('src/layout.js'))
  .replace('__LAYOUT__',()=>safe(design)).replace('__ADMIN__','false').replace('__DATA__',()=>json)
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

if(preview){
 const raw=fs.readFileSync('content/site.json')
 const hash=createHash('sha1').update('blob '+raw.length+'\0').update(raw).digest('hex')
 const page=read('src/public.html').replace('/*LAYOUT*/',()=>read('src/layout.js')).replace('__ADMIN__','false')
 const draft=read('admin/draft.js').replace('__SEED__',()=>safe({page,data:JSON.parse(raw),hash}))
 fs.mkdirSync('dist/admin')
 for(const file of ['index.html','content.html']){
   const editor=read('admin/'+file).replace('/*DRAFT*/',()=>draft)
   for(const [,code] of editor.matchAll(/<script>([\s\S]*?)<\/script>/g))new Script(code)
   fs.writeFileSync('dist/admin/'+file,editor)
 }
}
