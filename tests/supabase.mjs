import {createHandler} from '../supabase/functions/woolab-admin/handler.js'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const data=JSON.parse(readFileSync('content/site.json','utf8'))
const actors=new Map([['owner@example.org','owner']])
let count=0
const handler=createHandler({
 async user(id){return {email:id,email_confirmed_at:'verified',identities:[{provider:'google',identity_data:{email:id,email_verified:id!=='fake@example.org'}}]}},
 role:email=>actors.get(email),list:()=>[...actors],edit:(email,add)=>add?actors.set(email,'editor'):actors.delete(email),token:()=> 'fixture'
})
globalThis.fetch=async(url,options)=>{
 assert(url.startsWith('https://api.github.com/repos/WooLab-Kentech/WooLab-Kentech.github.io/contents/content/site.json'))
 if(options.method==='PUT'){
   const body=JSON.parse(options.body)
   assert.equal(body.branch,'main');assert.deepEqual(JSON.parse(Buffer.from(body.content,'base64')),data)
   count++;return Response.json({content:{sha:'new'},commit:{html_url:'https://github.com/'}})
 }
 return Response.json({content:Buffer.from(JSON.stringify(data)).toString('base64'),sha:'abc'})
}
const run=async(id,action,more={},origin='https://woolab-kentech.github.io')=>(await handler(new Request('https://example.org',{headers:{Origin:origin,Authorization:'Bearer '+id},method:'POST',body:JSON.stringify({action,...more})}))).status
const owner='owner@example.org',editor='editor@example.org',record={branch:'main',sha:'abc',data}
assert.equal(await run(owner,'session'),200)
assert.equal(await run(editor,'session'),403)
assert.equal(await run(owner,'add',{target:editor}),200)
assert.equal(await run(editor,'list'),403)
assert.equal(await run(editor,'add',{target:'x@example.org'}),403)
assert.equal(await run(owner,'remove',{target:owner}),400)
assert.equal(await run(editor,'publish',record,'https://example.org'),403)
assert.equal(await run(editor,'publish',{...record,branch:'other'}),400)
assert.equal(await run(editor,'publish',{...record,sha:'stale'}),409)
assert.equal(await run(editor,'publish',{...record,data:{...data,layout:{bad:true}}}),400)
assert.equal(await run(editor,'publish',record),200)
assert.equal(await run(owner,'remove',{target:editor}),200)
assert.equal(await run(editor,'publish',record),403)
assert.equal(count,1)
console.log('Supabase role and publishing checks passed')
