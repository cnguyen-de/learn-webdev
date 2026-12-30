import { readFileSync, existsSync } from 'node:fs'
import { chromium } from '/Users/chi/Coding/Private/learn-web/node_modules/playwright/index.mjs'
import { buildPreview } from '/Users/chi/Coding/Private/learn-web/src/lib/runner.ts'
const root='/Users/chi/Coding/Private/learn-web/src/projects/quest/'
const read=p=>existsSync(root+p)?readFileSync(root+p,'utf8'):''
export const code=d=>({html:read(d+'/index.html'),css:read(d+'/style.css'),js:read(d+'/script.js')})
export const engine=()=>({js:read('engine.js'),css:read('engine.css')})
export const out='/private/tmp/claude-501/s/333340691931/scratchpad/quest/'
export async function open(browser,c,w=700,h=540,opts={}){
  const ctx=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1.5,...opts}); const p=await ctx.newPage()
  p.on('pageerror',e=>console.log('ERR',e.message)); p.on('console',m=>console.log('LOG',m.text()))
  await p.setContent(buildPreview(c,engine())); return p
}
export const launch=()=>chromium.launch()
