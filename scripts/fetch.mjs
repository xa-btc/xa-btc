import {isPackage} from './packages.mjs'
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
async function get(path){
 const web=path.startsWith('https:')
 const headers={'User-Agent':'xa-profile'}
 if(!web && process.env.PROFILE_TOKEN) headers.Authorization='Bearer '+process.env.PROFILE_TOKEN
 const r=await fetch(web?path:'https://api.github.com'+path,{headers,signal:AbortSignal.timeout(25000)})
 if(!r.ok)throw Error(path+' HTTP '+r.status)
 return web?r.text():r.json()
}
async function pages(path){
 const out=[]
 for(let i=1;;i++){
 const a=await get(path+(path.includes('?')?'&':'?')+'per_page=100&page='+i)
 out.push(...a)
 if(a.length<100)return out
 }
}
const repos=[]
for(const r of await pages('/users/xa-btc/repos?type=owner')){
 if(r.private!==false||r.visibility!=='public'||r.owner.login!=='xa-btc')continue
 const path='/repos/'+r.full_name
 const releases=(await pages(path+'/releases')).filter(x=>!x.draft)
 const languages=await get(path+'/languages')
 let downloads=0
 for(const x of releases){
 const assets=x.assets.length>=30?await pages(path+'/releases/'+x.id+'/assets'):x.assets
 for(const a of assets) if(isPackage(r.name,a.name)) downloads+=a.download_count
 }
 const last=releases.filter(x=>!x.prerelease).sort((a,b)=>b.published_at.localeCompare(a.published_at))[0]
 repos.push({name:r.name,stars:r.stargazers_count,forks:r.forks_count,push:r.pushed_at,tag:last?.tag_name,downloads,languages})
 console.log(r.name,downloads,last?.tag_name)
}
const html=await get('https://github.com/users/xa-btc/contributions')
const days=Array.from(html.matchAll(/<td[^>]*data-date="([\d-]+)"[^>]*data-level="([0-4])"/g),m=>[m[1],+m[2]]).sort()
const counts=Array.from(html.matchAll(/<tool-tip[^>]*for="contribution-day[^>]*>(No|[\d,]+) contributions? on/gi),m=>Number(m[1].replaceAll(',',''))||0)
console.log(days.length,counts.length)
if(!repos.length||days.length<350||counts.length!==days.length)throw Error('Incomplete public data')
fs.writeFileSync('generated/public.json',JSON.stringify({date:new Date().toISOString().slice(0,10),repos,days,total:counts.reduce((a,b)=>a+b,0)},null,1)+'\n')
