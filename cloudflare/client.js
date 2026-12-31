function start(){
 const ns=draftKey+':'+seed.email
 const saved=JSON.parse(localStorage.getItem(ns)||'null')
 elem('account').textContent=seed.email+(seed.owner?' · 관리자':' · 편집자')
 elem('access').hidden=!seed.owner
 elem('app').hidden=false
 elem('leave').onclick=()=>{if(confirm('로그아웃할까요?')){window.onbeforeunload=null;location.replace('/cdn-cgi/access/logout')}}
 window.addEventListener('pagehide',()=>{elem('app').hidden=true})
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
 openEditor(saved?.data||seed.data,async data=>{
   const r=await fetch('/save',{method:'POST',redirect:'error',headers:{'X-Woo-Admin':'1','Content-Type':'application/json'},body:JSON.stringify({sha:seed.hash,data})})
   const result=await r.json()
   if(!r.ok)throw Error(result.error||'다시 로그인해 주세요.')
   seed.hash=result.sha;localStorage.removeItem(ns)
   return result.url
 },ns,saved?.id)
}
