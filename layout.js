let layout=__LAYOUT__,studioRoute='',currentScope=''
const fonts=['Arial','Georgia','Verdana','Trebuchet MS','Times New Roman','Courier New','system-ui','Malgun Gothic','Apple SD Gothic Neo','Gulim','Batang','sans-serif','serif']
const editTargets='.editablePart,h1,h2,h3,p,small,a,button,img,canvas,figcaption,summary,em,.use>div,.filters,.filters select,.filters input,.key,.authors,.citation i,.resources,.tabs,.row,.hero,.map,article,.use,figure,footer section,footer b'
function stableKey(n){
 const path=[]
 while(n&&n!==main){
 if(n.dataset.entry){path.unshift(n.dataset.entry);break}
 const siblings=n.parentElement?[...n.parentElement.children].filter(t=>t.tagName===n.tagName&&!t.hasAttribute('data-extra')):[n]
 path.unshift(n.tagName+siblings.indexOf(n))
 if(n.matches('header,footer'))break
 n=n.parentElement
 }
 return path.join('.')
}
function styleBlock(n,b){
 if(!b)return
 const s=n.style
 if(b.hidden)s.display='none'
 if(b.text!=null&&(!b.base||n.textContent===b.base||n.dataset.customized)){
 n.textContent=b.text;n.dataset.customized='1';s.whiteSpace='pre-line'
 }
 if(b.href&&n.tagName==='A')n.setAttribute('href',b.href)
 if(b.src&&n.tagName==='IMG')n.src=b.src
 if(b.alt!=null&&n.tagName==='IMG')n.alt=b.alt
 if(b.font)s.fontFamily=b.font
 if(b.weight)s.fontWeight=b.weight
 if(b.align)s.textAlign=b.align
 if(b.color)s.color=b.color
 if(b.bg)s.background=b.bg
 if(b.italic!=null)s.fontStyle=b.italic?'italic':'normal'
 for(const k of ['size','width','radius','padding','gap','x','y']){
 const prop={size:'font-size',width:'width',radius:'border-radius',padding:'padding',gap:'margin-bottom',x:'--move-x',y:'--move-y'}[k]
 if(b[k]!=null)s.setProperty(prop,b[k]+'px')
 }
 if(b.width){s.maxWidth='100%';if(n.tagName==='A')s.display='inline-block'}
 if(b.x||b.y||b.mx||b.my||b.mobileSize||b.mobileWidth||n.classList.contains('shifted')){
 n.classList.add('shifted')
 if(['A','EM','B','I','SPAN'].includes(n.tagName))s.display='inline-block'
 for(const [k,p] of [['mx','--small-x'],['my','--small-y'],['mobileSize','--small-size'],['mobileWidth','--small-width']])if(b[k]!=null)s.setProperty(p,b[k]+'px')
 if(b.mobileSize)n.classList.add('smallsize')
 if(b.mobileWidth)n.classList.add('smallwidth')
 }
}
function decorate(root){
 if(!root.querySelectorAll)return
 for(let n of root.querySelectorAll(editTargets)){
 if(n.dataset.block||n.closest('.adminAccess'))continue
 const prefix=n.closest('header,footer')?'shared':currentScope
 const id=prefix+':'+stableKey(n)
 const b=layout[id]
 if(n.tagName==='CANVAS'&&b?.src){
 const img=document.createElement('img');img.src=b.src;img.style.maxWidth='100%';n.replaceWith(img);n=img
 }
 n.dataset.block=id
 styleBlock(n,b)
 }
}
function decoratePage(route){
 if(!main.querySelectorAll)return
 currentScope=route
 decorate(document)
 for(const [id,b] of Object.entries(layout)){
 if(!id.startsWith(route+':extra-')||!b.kind)continue
 const n=document.createElement({text:'p',image:'img',button:'a'}[b.kind])
 n.dataset.extra='1';n.dataset.block=id;n.className='extra'+(b.kind==='button'?' btn':'')
 if(b.kind==='button')n.href='#join'
 const anchor=b.before&&[...main.children].filter(c=>!c.dataset.extra)[b.before-1]
 if(anchor)main.insertBefore(n,anchor);else main.append(n)
 styleBlock(n,b)
 }
}
