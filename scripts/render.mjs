import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const read=p=>JSON.parse(fs.readFileSync(p+'.json','utf8'))
const c=read('config/profile'), t=read('config/theme'), d=read('generated/public'), s=c.sections
const repos=d.repos.filter(r=>!c.exclude.includes(r.name)), url='https://github.com/xa-btc/'
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const num=x=>x.toLocaleString('en-US')
const sum=k=>repos.reduce((a,r)=>a+r[k],0)
const loop=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
let body='',files={}
const txt=(x,y,str,size=18,col='white',weight=400,anchor='start',extra='')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${col}" font-weight="${weight}" text-anchor="${anchor}" ${extra}>${esc(str)}</text>`
const box=(x,y,w,h,color,r=4,b='none')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}" stroke="${b}"/>`
function svg(path,w,h,art){
 files[path]=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="${esc(t.font)}">${art}</svg>`
 fs.writeFileSync(path,files[path]+'\n')
}
const center=x=>'<p align="center">'+x+'</p>\n'
const heading=x=>'<h3>'+x+'</h3>\n'
if(s.banner && fs.existsSync('assets/xa-galaxy.svg')){
 files['assets/xa-galaxy.svg']=fs.readFileSync('assets/xa-galaxy.svg','utf8')
 body+='<img src="assets/xa-galaxy.svg" width="100%" alt="XA — neon Bitcoin emblem against a magenta and blue galaxy"/>\n'
}else if(s.banner){
svg('assets/banner.svg',960,298,`<defs><linearGradient id="xa" x2="100%" y2="65%"><stop stop-color="${t.accent}"/><stop offset="1" stop-color="${t.purple}"/></linearGradient><pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M48 0H0V48" fill="none" stroke="#24304a"/></pattern><radialGradient id="glow"><stop stop-color="#384283" stop-opacity=".36"/><stop offset="1" stop-color="${t.hero}" stop-opacity="0"/></radialGradient></defs>
${box(0,0,960,298,t.hero,17)}${box(0,0,960,298,'url(#grid)',17)}${box(0,0,960,298,'url(#glow)')}
<style>@media(prefers-reduced-motion:no-preference){.signal{animation:trace 7s linear infinite}@keyframes trace{to{stroke-dashoffset:-460}}}</style>
<g fill="none" stroke="url(#xa)" stroke-width="2"><path id="line" opacity=".45" d="M0 245H155L242 158H358M604 126H710L796 40H960"/><path class="signal" stroke-dasharray="33 427" d="M0 245H155L242 158H358M604 126H710L796 40H960"/></g>
<path fill="url(#xa)" fill-rule="evenodd" d="M391 58H426L438 89L463 58H501L452 112L473 162H438L426 129L397 162H357L411 105ZM474 162L539 58H576L591 162H557L555 144H519L509 162ZM532 121H553L550 87Z"/>
${txt(480,215,'BUILD · INNOVATE · AUTOMATE',21,'#e1eaf7',500,'middle','letter-spacing="7"')}${txt(480,254,'OPEN SOURCE SOFTWARE & RESEARCH',15,'#a6bbd6',400,'middle','letter-spacing="4"')}`)
body+='<img src="assets/banner.svg" width="100%" alt="XA — Build · Innovate · Automate"/>\n'
}
if(s.intro)body+=center('<strong>'+esc(c.intro)+'</strong>')
if(s.links)body+=center(Object.entries(c.links).map(([name,href])=>`<a href="${esc(href)}">${esc(name)}</a>`).join('　 · 　'))
function panel(id,w,h,alt,draw,width='100%'){
 for(const mode of ['dark','light'])svg('generated/'+id+'-'+mode+'.svg',w,h,draw(...t[mode]))
 return `<picture><source media="(prefers-color-scheme: dark)" srcset="generated/${id}-dark.svg"><img width="${width}" alt="${esc(alt)}" src="generated/${id}-light.svg"/></picture>`
}
if(s.projects){
body+=heading('Featured projects')
const cards=c.featured.filter(([name])=>repos.some(r=>r.name===name)).map(([name,title,desc,path])=>{
 const r=repos.find(r=>r.name===name)
 const meta=r.tag?[r.tag,num(r.downloads)+' downloads'].join('  ·  '):''
 return '<a href="'+url+name+'">'+panel(name.replace(/^\./,'dot-'),472,126,title+' — '+desc+' '+meta,(bg,card,line,fg,muted,a)=>
 box(1,1,470,124,card,12,line)+`<path transform="translate(20 17)" d="${path}" fill="none" stroke="${a}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>`+
 txt(450,33,meta,15,a,500,'end')+txt(20,72,title,22,fg,700)+txt(20,102,desc,18,muted),'49%')+'</a>'
})
for(let i=0;i<cards.length;i+=2)body+=center(cards.slice(i,i+2).join(' '))
}
if(s.calendar){
body+=heading('Development activity')
body+=panel('calendar',960,188,num(d.total)+' contributions since '+d.days[0][0],(bg,card,line,fg,m,a)=>{
 const colors=[card,'#155664','#168e92',t.accent,t.purple]
 const start=new Date(d.days[0][0]).getUTCDay()
 const step=954/Math.ceil((start+d.days.length)/7)
 return d.days.map(([date,l],i)=>box(4+Math.floor((i+start)/7)*step,5+((i+start)%7)*18,step-3,15,colors[l],3)).join('')+
 txt(4,166,num(d.total)+' contributions',20,fg,650)+txt(250,166,d.days[0][0]+'  —  '+d.days.at(-1)[0],17,m)+txt(746,166,'Less',16,m)+loop(5,i=>box(792+i*21,152,16,16,colors[i]))+txt(905,166,'More',16,m)
})+'\n'
}
if(s.stats)body+=panel('stats',960,110,'Public repository totals', (bg,card,line,fg,m,a)=>['Repositories','Stars','Forks','Asset downloads'].map((label,i)=>box(1+i*242,2,231,102,card,12,line)+txt(116+i*242,49,num([repos.length,sum('stars'),sum('forks'),sum('downloads')][i]),32,a,700,'middle')+txt(116+i*242,81,label,17,fg,500,'middle')).join(''))+'\n'
if(s.languages){
const bytes={}
for(const r of repos)for(const [k,v] of Object.entries(r.languages))bytes[k]=(bytes[k]||0)+v
const all=Object.entries(bytes).sort((a,b)=>b[1]-a[1]), total=Object.values(bytes).reduce((a,b)=>a+b,0)
const top=all.slice(0,5)
if(all.length>5)top.push(['Other',all.slice(5).reduce((a,b)=>a+b[1],0)])
if(total)body+=heading('Languages by code size')+panel('languages',960,112,'Language distribution by bytes',(bg,card,line,fg,m)=>{
let x=3
return top.map(([name,n],i)=>{
 const w=954*n/total, left=6+i%3*320,y=54+Math.floor(i/3)*37,color=t.palette[i]
 x+=w
 return box(x-w,6,w,13,color,0)+box(left,y-13,13,13,color,6)+txt(left+24,y,name,18,fg,550)+txt(left+260,y,(100*n/total).toFixed(1)+'%',17,m,400,'end')
}).join('')
})+'\n'
}
if(s.recent)body+=heading('Recently pushed')+repos.filter(r=>r.push).sort((a,b)=>b.push.localeCompare(a.push)).slice(0,4).map(r=>`<a href="${url+r.name}">${r.name}</a> · ${r.push.slice(0,10)}<br>`).join('\n')+'\n'
body+=center('<sub>Public GitHub data · '+d.date+' UTC · <a href="https://xadocs.com/">xadocs.com</a></sub>')
if(!body.trim()||/undefined|NaN/.test(body+Object.values(files).join('').replace(/data:image\/jpeg;base64,[A-Za-z0-9+\/=]+/g,'')))throw Error('Invalid output')
for(const [,link] of body.matchAll(/(?:src|srcset|href)="([^"]+)"/g)){
 if(link.startsWith('https://'))new URL(link)
 else if(!files[link])throw Error('Invalid reference '+link)
}
fs.writeFileSync('README.md',body)
if(process.argv.includes('--preview')){
const html=body.replace(/(src|srcset)="([^"]+)"/g,(_,key,p)=>key+'="data:image/'+(p.endsWith('.png')?'png':'svg+xml')+';base64,'+Buffer.from(files[p]).toString('base64')+'"')
fs.writeFileSync('../XA-preview.html',`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>XA · GitHub profile</title><style>body{background:#0d1117;color:#f0f6fc;font:16px/1.55 system-ui;margin:auto;max-width:940px;padding:3%}main{border:1px solid #303945;border-radius:16px;padding:3%}a{color:#56d9cf;text-decoration:none}a:hover{text-decoration:underline}img{vertical-align:middle}h3{border-top:1px solid #303945;padding-top:24px;margin-top:28px}p{margin:12px 0}sub{opacity:.8}@media(prefers-color-scheme:light){body{background:white;color:#172031}a{color:#00776e}main,h3{border-color:#d0d7de}}</style><main>${html}</main>`)
}
console.log(repos.length,sum('stars'),sum('forks'),sum('downloads'),d.total)

