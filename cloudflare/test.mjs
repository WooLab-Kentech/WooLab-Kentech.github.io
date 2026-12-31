import assert from 'node:assert/strict'
import fs from 'node:fs'
import worker from './out/index.mjs'
const data=JSON.parse(fs.readFileSync('content/site.json','utf8'))
const env={ACCESS_AUD:'test',OWNER_EMAIL:'owner@example.org',EDITOR_EMAILS:'editor@example.org',GITHUB_TOKEN:'fake'}
const site='https://test.example.org'
let writes=0
globalThis.fetch=async(url,opt)=>{
 assert(url.startsWith('https://api.github.com/repos/WooLab-Kentech/WooLab-Kentech.github.io/contents/content/site.json'))
 if(opt.method==='PUT'){
  const body=JSON.parse(opt.body)
  assert.equal(body.branch,'main')
  assert.deepEqual(JSON.parse(Buffer.from(body.content,'base64')),data)
  writes++
  return Response.json({content:{sha:'updated'},commit:{html_url:'https://github.com/'}})
 }
 return Response.json({sha:'current',content:Buffer.from(JSON.stringify(data)).toString('base64')})
}
const request=(email,body,origin=site,aud='test')=>worker.fetch(new Request(site+(body?'/save':'/'),body?{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','X-Woo-Admin':'1'},body:JSON.stringify(body)}:{}),env,email?{access:{aud,getIdentity:async()=>({email})}}:{})
const user=env.EDITOR_EMAILS
assert.equal((await request(null)).status,403)
assert.equal((await request('guest@example.org')).status,403)
assert.equal((await request(user,null,site,'other')).status,403)
const html=await (await request(env.OWNER_EMAIL)).text()
assert(html.includes('id=app')&&!html.includes('github_pat_')&&!html.includes('__SEED__'))
assert.equal((await request(user,{data,sha:'current'},'https://bad.example.org')).status,403)
assert.equal((await request(user,{data,sha:'stale'})).status,409)
assert.equal((await request(user,{data:{...data,layout:{x:1}},sha:'current'})).status,400)
assert.equal((await request(user,{data,sha:'current'})).status,200)
assert.equal(writes,1)
console.log('Worker tests passed')
