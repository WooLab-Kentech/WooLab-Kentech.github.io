import fs from 'node:fs'
const read=p=>fs.readFileSync(p,'utf8')
const data=JSON.parse(read('default.json'))
for(const paper of data.papers)for(const path of paper[7]||[])if(typeof path==='string'&&path.startsWith('/figures/')&&!fs.existsSync('.'+path))throw Error(path)
fs.writeFileSync('index.html',read('public.html').replace('/*LAYOUT*/',()=>read('layout.js')).replace('__LAYOUT__','{}').replace('__ADMIN__','false').replace('__DATA__',()=>JSON.stringify(data).replaceAll('<','\\u003c').replaceAll('/figures/','./figures/')))
