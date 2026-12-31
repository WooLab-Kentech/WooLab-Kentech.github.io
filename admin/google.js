async function start(){
 const status=elem('authStatus'),login=elem('enter'),logout=elem('leave')
 login.disabled=true
 if(!seed.auth){status.textContent='Google 로그인을 준비하고 있습니다.';return}
 try{
  const sdk=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.95.3/+esm')
  const client=sdk.createClient(seed.auth.url,seed.auth.key,{auth:{storage:sessionStorage,flowType:'pkce',detectSessionInUrl:true,persistSession:true}})
  const session=await client.auth.getSession()
  async function leave(){
    window.onbeforeunload=null
    elem('app').hidden=true
    await client.auth.signOut({scope:'local'})
    location.replace(location.pathname)
  }
  logout.onclick=()=>{if(confirm('저장하지 않은 변경 내용을 닫고 로그아웃할까요?'))leave()}
  login.onclick=async()=>{
    if(session.data.session)await client.auth.signOut({scope:'local'})
    const {error}=await client.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname,queryParams:{prompt:'select_account'}}})
    if(error)status.textContent='Google 인증 설정을 확인하세요.'
  }
  login.disabled=false
  if(!session.data.session){status.textContent=session.error?'인증을 다시 시도하세요.':'등록한 Google 계정으로 로그인하세요.';return}
  const call=async body=>{
   const {data,error}=await client.functions.invoke('woolab-admin',{body})
   if(error){
     let message
     try{message=(await error.context.json()).error}catch{}
     throw Error(message||'관리자 서비스에 연결할 수 없습니다. 잠시 후 다시 로그인하세요.')
   }
   return data
  }
  const user=await call({action:'session'})
  const ns=draftKey+':'+session.data.session.user.id
  const saved=JSON.parse(localStorage.getItem(ns)||'null')
  const manage=elem('roles'),note=elem('roleNote')
  async function members(action='list',target){
    try{
      const {users}=await call({action,target})
      const list=elem('userList');list.replaceChildren()
      for(const u of users){
       const row=document.createElement('p')
       row.textContent=u.email+' · '+(u.role==='owner'?'소유자':'편집자')+' '
       if(u.role==='editor'){
        const b=document.createElement('button');b.textContent='권한 회수'
        b.onclick=()=>{if(confirm(u.email+' 계정의 편집 권한을 회수할까요?'))members('remove',u.email)}
        row.append(b)
       }
       list.append(row)
      }
      note.textContent='등록된 계정 '+users.length+'개'
    }catch(e){note.textContent=e.message}
  }
  elem('account').textContent=user.email+(user.role==='owner'?' · 소유자':' · 편집자')
  elem('access').hidden=user.role!=='owner'
  elem('access').onclick=()=>{manage.showModal();members()}
  elem('addUser').onsubmit=e=>{e.preventDefault();members('add',elem('email').value.trim());elem('email').value=''}
  elem('gate').hidden=true;elem('app').hidden=false
  elem('publish').disabled=seed.preview&&seed.branch==='main'
  window.addEventListener('pagehide',()=>{elem('app').hidden=true})
  window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
  openEditor(saved?.data||seed.data,async data=>{
    if(seed.preview&&seed.branch==='main')throw Error('미리보기는 초안만 저장할 수 있습니다.')
    const result=await call({action:'publish',branch:seed.branch,sha:seed.hash,data})
    seed.hash=result.sha;localStorage.removeItem(ns)
    return result.url
  },ns,saved?.id)
 }catch(e){status.textContent=e.message;elem('gate').hidden=false;elem('app').hidden=true}
}
