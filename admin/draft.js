const seed=__SEED__
const draftKey='woo-lab-admin:'+(seed.preview?'preview:'+seed.branch:'official')+':'+seed.hash
const loadDraft=()=>JSON.parse(localStorage.getItem(draftKey)||'null')
let baseline=loadDraft()
const initial=baseline?.data||seed.data
const pageFor=d=>{
 const safe=x=>JSON.stringify(x).replaceAll('<','\\u003c')
 const clean=structuredClone(d)
 delete clean.layout
 return seed.page.replace('__LAYOUT__',()=>safe(d.layout||{})).replace('__DATA__',()=>safe(clean).replaceAll('"/figures/','"../figures/'))
}
function validateSite(d){
 for(const link of [...d.contact.flatMap(r=>r.slice(3)),...d.news.map(r=>r[4]),...d.papers.map(r=>r[5])])
 if(link&&!/^https:\/\/[^\s<>"\\]+$/i.test(link))throw Error('외부 링크에 https:// 주소를 입력하세요.')
 for(const b of Object.values(d.layout||{})){
 if(b.href&&!/^(?:https?:\/\/|mailto:|tel:|#|\/(?!\/))[^\s<>"\\]+$/i.test(b.href))throw Error('잘못된 링크입니다.')
 }
}
function storeDraft(d){
 validateSite(d)
 if(loadDraft()?.id!==baseline?.id)throw Error('다른 탭에서 저장했어요. 새로고침 후 다시 편집해 주세요.')
 const next={id:crypto.randomUUID(),data:d}
 try{localStorage.setItem(draftKey,JSON.stringify(next))}catch{throw Error('브라우저 저장 공간이 부족합니다. 이미지 크기를 줄여 주세요.')}
 baseline=next
}
function fileURL(blob){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(blob)})}
function exportDraft(){
 const file=new Blob([JSON.stringify(loadDraft()?.data||seed.data,null,2)+'\n'],{type:'application/json'})
 const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download='site.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function openSync(){
 const dialog=document.getElementById('sync')
 dialog.showModal()
 const copy=document.getElementById('copyDraft'),note=document.getElementById('syncNote')
 const payload=JSON.stringify(loadDraft()?.data||seed.data,null,2)+'\n'
 copy.disabled=true
 document.getElementById('editOnGit').hidden=true
 if(seed.preview&&seed.branch==='main'){note.textContent='아직 개편 브랜치가 없습니다. 공식 수정은 공식 Admin을 이용하세요.';return}
 note.textContent=seed.branch+' 버전 확인 중…'
 fetch('https://api.github.com/repos/WooLab-Kentech/WooLab-Kentech.github.io/contents/content/site.json?ref='+encodeURIComponent(seed.branch),{cache:'no-store',signal:AbortSignal.timeout(10000)}).then(r=>r.json()).then(meta=>{
 if(meta.sha!==seed.hash)throw Error('버전을 확인할 수 없거나 다른 변경이 있어요. 먼저 초안을 다운로드하고 최신 미리보기를 확인하세요.')
 if(new Blob([payload]).size>950000)throw Error('온라인 편집에 큰 파일입니다. 초안을 다운로드해 이 대화에 첨부해 주세요.')
 note.textContent='GitHub에서 파일 내용을 Ctrl+A → Ctrl+V로 교체한 후 Commit changes를 눌러 '+seed.branch+'에 저장하세요. 공개 저장소이므로 개인정보는 제외하세요.'
 copy.disabled=false
 }).catch(e=>note.textContent=e.message)
 copy.onclick=async()=>{
 try{await navigator.clipboard.writeText(payload)
 document.getElementById('editOnGit').hidden=false;copy.textContent='복사 완료 · 다시 복사'
 }catch{note.textContent='클립보드 접근이 제한됐어요. 파일을 다운로드하세요.'}
 }
}
document.getElementById('discard').onclick=()=>{
 if(confirm('이 브라우저에 저장한 화면 및 콘텐츠 초안을 모두 삭제할까요?')){localStorage.removeItem(draftKey);location.reload()}
}
window.addEventListener('pageshow',e=>{if(e.persisted&&loadDraft()?.id!==baseline?.id)location.reload()})
