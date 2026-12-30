import { chromium } from '/Users/chi/Coding/Private/learn-web/node_modules/playwright/index.mjs'
const [,, url, out, w='1280', h='900', full='1'] = process.argv
const b = await chromium.launch(); const p = await b.newPage({viewport:{width:+w,height:+h}})
p.on('pageerror',e=>console.log('PAGEERR',e.message)); p.on('console',m=>['error','warning'].includes(m.type())&&console.log(m.type(),m.text().slice(0,300)))
await p.goto('http://localhost:4321'+url); await p.waitForTimeout(1500)
if(full==='1'){ const H=await p.evaluate(()=>document.body.scrollHeight); for(let y=0;y<H;y+=600){await p.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y);await p.waitForTimeout(150)} await p.waitForTimeout(700) }
console.log('overflow', await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth))
await p.screenshot({path:out,fullPage:full==='1'}); await b.close()
