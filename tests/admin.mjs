import fs from 'node:fs'
import {Script,createContext} from 'node:vm'
import assert from 'node:assert/strict'
import {setTimeout as pause} from 'node:timers/promises'
const html=fs.readFileSync('dist/admin/index.html','utf8')
const src=html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>'))
const dom={},items=[]
function element(tag){
 const e={tag,style:{},children:[],isConnected:true,
 append(...a){this.children.push(...a)},setAttribute(){},replaceChildren(){this.children=[]}}
 items.push(e);return e
}
const get=id=>dom[id]??=element(id)
const storage=new Map(),calls=[]
let role={},remoteSha='changed'
class Reader{async readAsDataURL(blob){this.result='data:;base64,'+Buffer.from(await blob.arrayBuffer()).toString('base64');this.onload()}}
const c=createContext({document:{addEventListener(){},getElementById:get,createElement:element,querySelector:x=>get(x.replace(/^#/,''))},location:{hash:''},history:{replaceState(){}},scrollTo(){},addEventListener(){},setTimeout:(fn,ms)=>ms<30000?setTimeout(fn,ms):0,clearTimeout,AbortController,AbortSignal,crypto,structuredClone,Blob,FileReader:Reader,localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},confirm:()=>true,alert:m=>calls.push(m),fetch:async(url,opts)=>{
 if(url.includes('crossref.org')){
   assert(!opts.headers)
   return {ok:true,json:async()=>({message:{title:['Paper X'],issued:{'date-parts':[[2026]]},author:[{given:'Sunghwa',family:'Woo'}],'container-title':['Journal']}})}
 }
 if(opts.method==='PUT'){calls.push(JSON.parse(opts.body));return {ok:true,json:async()=>({content:{sha:'new'},commit:{html_url:'https://github.com/'}})}}
 return {ok:true,json:async()=>url.endsWith('/user')?{login:'tester',id:1}:url.includes('/contents/')?{sha:remoteSha}:{permissions:role}}
}})
c.window=c
new Script(src+';globalThis.fixture={seed,labAuthorMatcher}').runInContext(c)
const {seed,labAuthorMatcher}=c.fixture
const match=labAuthorMatcher({...seed.data,members:[['Min Ji Kim','','Current','','','MJ Kim'],['김철수','','Alumni']]})
assert(match('Sung-Hwa Woo')&&match('김철수')&&match('Kim Min-Ji')&&match('MJ Kim')&&!match('Sang Woo Seo')&&!match('S Woo'))
const google=src.includes('signInWithOAuth')
if(google){
 assert(!src.includes('github_pat_'))
 assert(!html.includes('id=key'))
 new Script("openEditor(structuredClone(seed.data),async d=>{if(!role.push)throw Error('쓰기');if(seed.hash!==remoteSha)throw Error('원본');calls.push({branch:seed.branch,content:encodeTest(d)});return 'https://github.com/'},'test',undefined)").runInContext(Object.assign(c,{role,remoteSha,calls,encodeTest:d=>Buffer.from(JSON.stringify(d)).toString('base64')}))
 role.push=true
 if(seed.preview&&seed.branch==='main')get('publish').disabled=true
}else{
const login=async()=>{get('key').value='github_pat_fixture';await get('login').onsubmit({preventDefault(){}})}
await login()
assert.equal(get('app').hidden,true)
role={push:true,admin:false};await login()
assert.equal(get('app').hidden,false,get('authStatus').textContent)
assert(get('access').hidden)
}
const title=items.find(e=>e.value===seed.data.home[0][0])
title.value='Edited home';title.oninput()
await pause(260)
assert(get('live').srcdoc.includes('Edited home'))
for(const [,code] of get('live').srcdoc.matchAll(/<script>([\s\S]*?)<\/script>/g))new Script(code)
await get('save').onclick()
assert(storage.size===1)
items.find(e=>e.textContent==='논문').onclick()
let input=items.find(e=>e.placeholder?.startsWith('10.'))
input.value='https://doi.org/10.1234/demo';input.oninput()
await pause(1200)
assert(get('live').srcdoc.includes('Paper X'))
assert(items.some(e=>e.tag==='strong'&&e.textContent==='Sunghwa Woo'))
if(!seed.preview){
 await get('publish').onclick();assert(calls.at(-1).includes('원본'))
 role.push=false;remoteSha=seed.hash;c.remoteSha=remoteSha;await get('publish').onclick();assert(calls.at(-1).includes('쓰기'))
 role.push=true;await get('publish').onclick()
 assert.equal(calls.at(-1).branch,'main')
 assert.equal(JSON.parse(Buffer.from(calls.at(-1).content,'base64')).papers[0][3],'10.1234/demo')
}else if(seed.branch==='main')assert(get('publish').disabled)
console.log('Admin checks passed',seed.preview?'preview':'main')
