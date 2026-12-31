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
let html=read('src/public.html').replace('/*AUTHORS*/',()=>read('src/authors.js')).replace('/*LAYOUT*/',()=>read('src/layout.js'))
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

{
 const branch=preview?(process.env.PREVIEW_BRANCH||'main'):'main'
 if(!/^(main|preview-v[0-9]+\.[0-9]+(?:\.[0-9]+)?)$/.test(branch))throw Error('Unexpected branch')
 const label=preview?'미리보기':'공식 홈페이지'
 const notice=preview?(branch==='main'?'개편 브랜치가 없어 현재 공식 버전을 표시합니다. 이곳에서는 초안만 편집할 수 있습니다.':branch+'에 커밋하면 미리보기만 갱신됩니다.'):'main에 커밋하면 공식 홈페이지에 공개됩니다.'
 const raw=fs.readFileSync('content/site.json')
 const hash=createHash('sha1').update('blob '+raw.length+'\0').update(raw).digest('hex')
 const page=read('src/public.html').replace('/*AUTHORS*/',()=>read('src/authors.js')).replace('/*LAYOUT*/',()=>read('src/layout.js')).replace('__ADMIN__','false')
 const draft=read('admin/draft.js').replace('__SEED__',()=>safe({page,data:JSON.parse(raw),hash,preview,branch}))
 fs.mkdirSync('dist/admin')
 const render=s=>s.replaceAll('__LABEL__',label).replaceAll('__NOTICE__',notice).replaceAll('__TARGET__',branch)
 const editor=render(read('admin/content.html')).replace('/*AUTHORS*/',()=>read('src/authors.js')).replace('/*DRAFT*/',()=>draft)
 for(const [,code] of editor.matchAll(/<script>([\s\S]*?)<\/script>/g))new Script(code)
 fs.writeFileSync('dist/admin/index.html',editor)
 const redirect='<!doctype html><meta charset=utf-8><meta http-equiv="refresh" content="0;url=./"><a href="./">콘텐츠 관리</a>'
 for(const file of ['content.html','visual.html'])fs.writeFileSync('dist/admin/'+file,redirect)
}
