const repo='https://api.github.com/repos/WooLab-Kentech/WooLab-Kentech.github.io/contents/content/site.json'
const publicSite='https://woolab-kentech.github.io'
const reply=(message,status=200,type='application/json')=>new Response(type==='application/json'?JSON.stringify(message):message,{status,headers:{'Content-Type':type+'; charset=utf-8','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"frame-ancestors 'none'; base-uri 'none'; form-action 'self'; object-src 'none'"}})
const failure=(error,code)=>reply({error},code)
const safe=value=>JSON.stringify(value).replaceAll('<','\\u003c')
function valid(data,old){
 if(!data||Object.keys(old).sort().join()!==Object.keys(data).sort().join())return false
 if(safe(old.layout||{})!==safe(data.layout||{}))return false
 const widths={home:4,pi:5,members:5,templates:6,papers:8,news:5,gallery:3,research:3,methods:2,uses:2,join:1,steps:2,contact:5}
 const image=s=>!s||/^\/figures\/[\w.-]+\.webp$/.test(s)||/^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/]+=*$/.test(s)
 const link=s=>!s||/^https:\/\/[^\s<>"\\]+$/i.test(s)
 for(const [key,n] of Object.entries(widths)){
   const list=data[key]
   if(!Array.isArray(list)||(['home','pi','join','research','contact','templates'].includes(key)&&list.length!==old[key].length))return false
   for(const r of list){
     if(!Array.isArray(r)||r.length<n||r.length>n+Number(key==='members'||key==='pi')||!r.every((v,i)=>key==='papers'&&[4,7].includes(i)?Array.isArray(v):typeof v==='string'))return false
     if(key==='templates'&&r.some((s,i)=>i===2?!/^#[0-9a-f]{6}$/i.test(s):i<4?!/^\d{1,2}$/.test(s):!/^(left|right|yes|no|bottom|\d{1,2})$/.test(s)))return false
     if(key==='papers'&&(!/^\d{4}$/.test(r[0])||!/^10\.\d{4,9}\/\S+$/i.test(r[3])||!link(r[5])||!r[4].every(a=>Array.isArray(a)&&typeof a[0]==='string'&&a.slice(1).every(b=>typeof b==='boolean'))||!r[7].every(f=>Array.isArray(f)&&image(f[0])&&typeof f[1]==='string')))return false
     if(key==='contact'&&(!link(r[3])||!link(r[4]))||key==='news'&&!link(r[4])||key==='gallery'&&!image(r[0])||['members','pi'].includes(key)&&!image(r[4]))return false
   }
 }
 return true
}
function encode(s){
 const bytes=new TextEncoder().encode(s)
 let raw=''
 for(let i=0;i<bytes.length;i+=16384)raw+=String.fromCharCode(...bytes.subarray(i,i+16384))
 return btoa(raw)
}
export default {async fetch(req,env,ctx){
 try{
   const url=new URL(req.url)
   if(!ctx.access||!env.ACCESS_AUD||ctx.access.aud!==env.ACCESS_AUD)return failure('Access 인증이 필요합니다.',403)
   const who=await ctx.access.getIdentity()
   const email=who?.email?.trim().toLowerCase()
   const owner=!!email&&email===env.OWNER_EMAIL?.trim().toLowerCase()
   if(!owner&&(!email||!(env.EDITOR_EMAILS||'').toLowerCase().split(',').map(x=>x.trim()).includes(email)))return failure('등록되지 않은 사용자입니다.',403)
   const save=req.method==='POST'&&url.pathname==='/save'
   if(!save&&!(req.method==='GET'&&url.pathname==='/'))return failure('Not found',404)
   if(save&&(req.headers.get('Origin')!==url.origin||req.headers.get('X-Woo-Admin')!=='1'||!req.headers.get('Content-Type')?.startsWith('application/json')))return failure('잘못된 출처',403)
   if(!env.GITHUB_TOKEN)return failure('서버 연결 설정이 필요합니다.',503)
   const headers={Authorization:'Bearer '+env.GITHUB_TOKEN,Accept:'application/vnd.github+json','User-Agent':'WooLab-Content-Admin'}
   const file=await fetch(repo+'?ref=main',{headers,redirect:'error',cache:'no-store'})
   if(!file.ok)return failure('GitHub 연결 실패',502)
   const meta=await file.json()
   let data
   if(meta.content)data=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(meta.content),x=>x.charCodeAt(0))))
   else{
     const raw=await fetch(repo+'?ref=main',{headers:{...headers,Accept:'application/vnd.github.raw+json'},redirect:'error',cache:'no-store'})
     if(!raw.ok||raw.headers.get('etag')?.replaceAll('"','')!==meta.sha)return failure('원본을 다시 확인하세요.',409)
     data=await raw.json()
   }
   if(!save){
     const seed={data,branch:'main',preview:false,hash:meta.sha,email,owner,page:PAGE}
     return reply(EDITOR.replace('__SEED__',()=>safe(seed)),200,'text/html')
   }
   if(Number(req.headers.get('Content-Length'))>4800000)return failure('용량 초과',413)
   const payload=await req.json()
   if(payload.sha!==meta.sha)return failure('다른 사람이 수정했습니다. 새로고침 후 다시 확인하세요.',409)
   if(!valid(payload.data,data))return failure('입력 내용과 이미지 형식을 확인하세요.',400)
   const text=JSON.stringify(payload.data,null,2)+'\n'
   if(new TextEncoder().encode(text).length>4500000)return failure('용량 초과',413)
   const r=await fetch(repo,{method:'PUT',headers:{...headers,'Content-Type':'application/json'},redirect:'error',body:JSON.stringify({branch:'main',message:'Update Woo Lab content via Cloudflare Access',sha:meta.sha,content:encode(text)})})
   if(!r.ok)return failure('GitHub 저장 실패 · 권한과 최신 버전을 확인하세요.',r.status)
   const result=await r.json()
   return reply({sha:result.content.sha,url:result.commit.html_url})
 }catch{return failure('관리자 요청을 처리하지 못했습니다.',500)}
}}
