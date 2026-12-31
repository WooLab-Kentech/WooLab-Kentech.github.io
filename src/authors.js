function labAuthorMatcher(site){
 const key=s=>String(s||'').normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
 const names=new Set()
 for(const r of [...site.pi,...site.members]){
   const name=r[0].replace(/,?\s+(?:ph\.?d\.?|m\.?d\.?)$/i,'').trim()
   for(const item of [name,...(r[5]||'').split(';')]){
     const value=item.trim()
     if(!value)continue
     names.add(key(value))
     const parts=value.split(/\s+/)
     if(parts.length>1)names.add(key(parts.at(-1)+' '+parts.slice(0,-1).join(' ')))
   }
 }
 return name=>names.has(key(name))
}
