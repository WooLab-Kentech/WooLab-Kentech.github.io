const repo='https://api.github.com/repos/WooLab-Kentech/WooLab-Kentech.github.io/contents/content/site.json'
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
const origin='https://woolab-kentech.github.io'
const headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'authorization,apikey,content-type,x-client-info','Access-Control-Allow-Methods':'POST, OPTIONS','Cache-Control':'no-store','Content-Type':'application/json'}
const out=(data,status=200)=>new Response(JSON.stringify(data),{status,headers})
const fail=(error,status)=>out({error},status)
const sameEmail=(a,b)=>typeof a==='string'&&a.toLowerCase()===b
export function createHandler(service){
 return async request=>{
 try{
  if(request.headers.get('Origin')!==origin)return fail('Origin denied',403)
  if(request.method==='OPTIONS')return new Response(null,{headers})
  if(request.method!=='POST')return fail('Method denied',405)
  const bearer=request.headers.get('Authorization')?.match(/^Bearer (\S+)$/i)
  if(!bearer)return fail('로그인하세요.',401)
  const user=await service.user(bearer[1])
  const email=user?.email?.toLowerCase()
  if(!email||!user.email_confirmed_at||!user.identities?.some(i=>i.provider==='google'&&i.identity_data?.email_verified===true&&sameEmail(i.identity_data.email,email)))return fail('인증된 Google 계정이 필요합니다.',403)
  const role=await service.role(email)
  if(!['owner','editor'].includes(role))return fail('허용된 계정이 아닙니다.',403)
  if(Number(request.headers.get('content-length'))>4800000)return fail('이미지 크기를 줄여 주세요.',413)
  const {action,branch,sha,data,target}=await request.json()
  if(action==='session')return out({role,email})
  if(['list','add','remove'].includes(action)){
   if(role!=='owner')return fail('관리자 권한이 필요합니다.',403)
   if(action!=='list'){
    const addr=String(target||'').trim().toLowerCase()
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(addr)||addr.length>254||addr===email)return fail('편집자 이메일을 확인하세요.',400)
    if(await service.role(addr)==='owner')return fail('소유자는 변경할 수 없습니다.',403)
    await service.edit(addr,action==='add')
   }
   return out({users:await service.list()})
  }
  if(action!=='publish'||typeof branch!=='string'||!/^(main|preview-v\d+\.\d+(?:\.\d+)?)$/.test(branch))return fail('지원하지 않는 작업입니다.',400)
  const token=service.token()
  if(!token)return fail('GitHub 저장 연결이 필요합니다.',503)
  const auth={Authorization:'Bearer '+token,Accept:'application/vnd.github+json','User-Agent':'WooLab-Admin'}
  const file=await fetch(repo+'?ref='+branch,{headers:auth,redirect:'error'})
  if(!file.ok)return fail('GitHub 파일 확인 실패',502)
  const meta=await file.json()
  if(!meta.sha||sha!==meta.sha)return fail('원본이 변경됐습니다. 새로고침 후 다시 확인하세요.',409)
  const blob=meta.content?meta:await (await fetch('https://api.github.com/repos/WooLab-Kentech/WooLab-Kentech.github.io/git/blobs/'+meta.sha,{headers:auth,redirect:'error'})).json()
  const old=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(blob.content),x=>x.charCodeAt(0))))
  if(!valid(data,old))return fail('콘텐츠 형식 또는 이미지와 링크를 확인하세요.',400)
  const text=JSON.stringify(data,null,2)+'\n'
  if(new TextEncoder().encode(text).length>4500000)return fail('이미지 크기를 줄여 주세요.',413)
  const r=await fetch(repo,{method:'PUT',headers:{...auth,'Content-Type':'application/json'},redirect:'error',body:JSON.stringify({branch,sha,message:'Update Woo Lab content via Admin',content:encode(text)})})
  if(!r.ok)return fail('저장 권한 또는 원본 변경 여부를 확인하세요.',r.status)
  const result=await r.json()
  return out({sha:result.content.sha,url:result.commit.html_url})
 }catch{return fail('요청을 처리하지 못했습니다.',500)}
 }
}
