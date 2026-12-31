const seed=__SEED__
const root='https://api.github.com/repos/WooLab-Kentech/WooLab-Kentech.github.io'
const resource='/contents/content/site.json'
const elem=id=>document.getElementById(id)
const draftKey='woo-content:'+seed.branch+':'+(seed.preview?'preview':'live')+':'+seed.hash
const pageFor=(d,route,doi)=>{
 const safe=x=>JSON.stringify(x).replaceAll('<','\\u003c')
 const clean=structuredClone(d)
 delete clean.layout
 return seed.page.replace('__LAYOUT__',()=>safe(d.layout||{}))
 .replace('__DATA__',()=>safe(clean).replaceAll('"/figures/','"../figures/'))
 .replace('</html>',()=>'<script>window.wooEditor.openPage('+safe(route)+','+safe(doi||null)+')<\/script></html>')
}
function validateSite(d){
 for(const link of [...d.contact.flatMap(r=>r.slice(3)),...d.news.map(r=>r[4]),...d.papers.map(r=>r[5])])
 if(link&&!/^https:\/\/[^\s<>"\\]+$/i.test(link))throw Error('외부 링크에 https:// 주소를 입력하세요.')
}
function fileURL(blob){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(blob)})}
async function start(){
 let token='',session=0
 const key=elem('key'),status=elem('authStatus')
 const request=async(url,method='GET',body)=>{
   if(!token)throw Error('다시 로그인해 주세요.')
   const r=await fetch(url,{method,headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+token,...(body?{'Content-Type':'application/json'}:{})},credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',cache:'no-store',signal:AbortSignal.timeout(30000),body:body?JSON.stringify(body):undefined})
   if(r.status===409||r.status===422)throw Error('다른 변경 또는 브랜치 규칙과 충돌합니다. 초안을 내보낸 뒤 새로고침하세요.')
   if(!r.ok)throw Error('GitHub 인증 또는 권한 확인 실패 ('+r.status+'). 토큰 만료일과 저장소 접근 범위를 확인하세요.')
   return r.json()
 }
 const auth=async()=>{
   const [user,repo]=await Promise.all([request('https://api.github.com/user'),request(root)])
   if(!repo.permissions?.push)throw Error('이 저장소의 쓰기 권한이 필요합니다.')
   return {login:user.login,id:user.id,admin:!!repo.permissions.admin}
 }
 elem('login').onsubmit=async e=>{
   e.preventDefault()
   if(!key.value.trim().startsWith('github_pat_')){status.textContent='이 저장소 전용 fine-grained 토큰을 사용하세요.';return}
   token=key.value.trim();key.value=''
   elem('enter').disabled=true;status.textContent='GitHub 권한 확인 중…'
   try{
     const user=await auth()
     const ns=draftKey+':'+user.id
     const baseline=JSON.parse(localStorage.getItem(ns)||'null')
     const publish=async d=>{
       if(seed.preview&&seed.branch==='main')throw Error('개편 브랜치가 없어 초안만 저장할 수 있습니다.')
       const current=await auth()
       if(current.id!==user.id)throw Error('계정 변경을 확인하세요.')
       const file=await request(root+resource+'?ref='+encodeURIComponent(seed.branch))
       if(file.sha!==seed.hash)throw Error('원본이 변경됐습니다. 초안을 내보낸 뒤 최신 페이지에서 다시 확인하세요.')
       const blob=new Blob([JSON.stringify(d,null,2)+'\n'],{type:'application/json'})
       if(blob.size>4500000)throw Error('파일이 너무 큽니다. 업로드할 이미지를 줄여 주세요.')
       const content=(await fileURL(blob)).split(',')[1]
       const result=await request(root+resource,'PUT',{branch:seed.branch,sha:file.sha,content,message:'Update Woo Lab content via Admin'})
       seed.hash=result.content.sha
       localStorage.removeItem(ns)
       return result.commit.html_url
     }
     elem('account').textContent=user.login+' · '+(user.admin?'관리자':'편집자')
     elem('access').hidden=!user.admin
     elem('publish').disabled=seed.preview&&seed.branch==='main'
     elem('gate').hidden=true;elem('app').hidden=false
     function logout(){token='';location.reload()}
     elem('leave').onclick=()=>{if(confirm('저장하지 않은 변경을 닫고 로그아웃할까요?')){window.onbeforeunload=null;logout()}}
     window.addEventListener('pagehide',()=>{token='';elem('app').hidden=true})
     window.addEventListener('pageshow',e=>{if(e.persisted)logout()})
     const renew=()=>{clearTimeout(session);session=setTimeout(()=>{token='';elem('publish').disabled=true;elem('account').textContent='세션 만료 · 초안 저장 후 새로고침'},1800000)}
     for(const ev of ['input','pointerdown'])document.addEventListener(ev,renew)
     renew()
     openEditor(baseline?.data||seed.data,publish,ns,baseline?.id)
   }catch(error){token='';status.textContent=error.message;elem('enter').disabled=false;elem('gate').hidden=false;elem('app').hidden=true}
 }
}
