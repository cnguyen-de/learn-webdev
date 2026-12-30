import { chromium } from '/Users/chi/Coding/Private/learn-web/node_modules/playwright/index.mjs'
import { readFileSync } from 'node:fs'
import { buildPreview } from '/Users/chi/Coding/Private/learn-web/src/lib/runner.ts'
const root='/Users/chi/Coding/Private/learn-web/src/projects/band/', S=new URL('.',import.meta.url).pathname
const rd=f=>readFileSync(root+f,'utf8')
const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']})
const errs=[]
for (const [name,v,w,h] of [['s','starter/de',700,540],['f','finished/en',700,540],['sp','starter/en',360,520],['fp','finished/de',360,520],['tall','starter/de',598,640],['tiny','finished/de',340,356]]) {
  const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:1.5})
  p.on('pageerror',e=>errs.push(name+e.message)); p.on('console',m=>['error','warning'].includes(m.type())&&errs.push(name+m.text()))
  await p.setContent(buildPreview({html:rd(v+'/index.html'),css:rd(v+'/style.css'),js:rd(v+'/script.js')},{js:rd('engine.js'),css:rd('engine.css')},v.slice(-2)))
  await p.waitForTimeout(1300)
  if(name=='s') await p.screenshot({path:S+name+'0.png'})
  await p.click('#play'); await p.waitForTimeout(2480)
  await p.screenshot({path:S+name+'1.png'})
  if(name[0]=='f'){ for(let i=0;i<5;i++) await p.locator('.crowd').dispatchEvent('click')
    await p.click('#drop'); await p.waitForTimeout(700); await p.screenshot({path:S+name+'2.png'})
    await p.waitForFunction(()=>document.querySelector('.party'),null,{timeout:8000}).catch(()=>errs.push('no party')); await p.waitForTimeout(350); await p.screenshot({path:S+name+'3.png'}) }
  await p.close()
}
console.log(errs); await b.close()
