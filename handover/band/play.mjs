import { chromium } from '/Users/chi/Coding/Private/learn-web/node_modules/playwright/index.mjs'
import { readFileSync } from 'node:fs'
import { buildPreview } from '/Users/chi/Coding/Private/learn-web/src/lib/runner.ts'
import { make } from './build.mjs'
const root='/Users/chi/Coding/Private/learn-web/src/projects/band/', S=new URL('.',import.meta.url).pathname
const rd=f=>readFileSync(root+f,'utf8'), eng={js:rd('engine.js'),css:rd('engine.css')}
const { default: project } = await import(root+'project.ts')
const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']})
const open=async(code,lang='de',w=700,h=540,opt={})=>{const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1.5,...opt}); const p=await c.newPage(); p.errs=[]; p.on('pageerror',e=>p.errs.push(e.message)); await p.setContent(buildPreview(code,eng,lang)); return p}
// every solution alone, plus as a plain paste at the end of the file
for(const lang of ['de','en']) for(const m of project.missions){
  const code=make(lang,[m.id]); const row=[]
  for(const other of project.missions){const p=await open(code,lang); const ok=await p.evaluate(([src,code])=>new Function('code',src)(code),[other.check,code]); if(ok) row.push(other.id); if(p.errs.length) row.push('ERR'+p.errs); await p.context().close()}
  console.log(lang,m.id,'->',row.join(), row.join()===m.id?'ok':'FAIL')
}
const st=make('de',[]), fin=make('de',project.missions.map(m=>m.id))
let p=await open(st); const beat=()=>p.evaluate(()=>window.__band.beat)
await p.click('#clear'); const cells=p.locator('.tall .step'); const bx=async i=>cells.nth(i).boundingBox()
let a=await bx(0),z=await bx(15); await p.mouse.move(a.x+8,a.y+a.height-4); await p.mouse.down(); await p.mouse.move(z.x+8,z.y+4,{steps:40}); await p.mouse.up()
console.log('drawn tune',(await beat()).tune.join('')); 
await p.locator('.row').nth(0).locator('.step').nth(0).focus(); await p.keyboard.press('Space'); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); await p.keyboard.press('Enter'); console.log('keys boom',(await beat()).boom.join(''))
await p.click('#raccoon'); await p.click('#fox'); console.log('played',await p.evaluate(()=>window.__band.played))
await p.click('#play'); await p.waitForTimeout(700); console.log('playing',await p.evaluate(()=>isPlaying()), await p.textContent('#play')); await p.click('#play'); await p.waitForTimeout(100); console.log('stopped',await p.locator('.now').count(),p.errs); await p.context().close()
// timing of steps
p=await open(fin); await p.click('#play'); const gaps=await p.evaluate(()=>new Promise(r=>{const t=[];onBeat(()=>{t.push(performance.now());if(t.length>12)r(t.slice(1).map((x,i)=>Math.round(x-t[i])))})})); console.log('beat gaps (508 expected)',gaps.join(' '))
await p.click('#drop'); await p.waitForTimeout(200); await p.click('#play'); console.log('stop in drop',await p.locator('.stage').getAttribute('class')); await p.context().close()
// friendly errors
for(const [x,y] of [["boom: 'x..x","bom: 'x..x"],["let speed = 104","let speed = 'fast'"],["tick: 'x.x.x.x.x.x.x.xx'","tick: 5"]]){p=await open({...st,js:st.js.replace(x,y)});console.log(p.errs);await p.context().close()}
// five players, unknown animal, dance frame, reduced motion
const five={...fin,html:fin.html.replace('id="frog"></button>','id="frog"></button><button class="player" id="goose"></button>')}
p=await open(five); await p.click('#play'); await p.waitForTimeout(2650); await p.screenshot({path:S+'five.png'}); await p.context().close()
p=await open(five,'de',360,520); await p.click('#play'); await p.waitForTimeout(2650); await p.screenshot({path:S+'fivep.png'}); await p.context().close()
p=await open({...st,html:st.html.replace('id="fox"','id="cat"')}); await p.waitForTimeout(300); await p.screenshot({path:S+'cat.png'}); console.log('cat',p.errs); await p.context().close()
p=await open(fin,'de',700,540,{reducedMotion:'reduce'}); await p.click('#play'); await p.waitForTimeout(800); await p.click('#drop'); await p.waitForTimeout(3000); console.log('calm',p.errs, await p.locator('.fx > *').count()); 
console.log('calm dance check',await p.evaluate(src=>new Function('code',src)(),project.missions[3].check)); await b.close()
