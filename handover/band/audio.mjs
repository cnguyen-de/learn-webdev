import { chromium } from '/Users/chi/Coding/Private/learn-web/node_modules/playwright/index.mjs'
import { readFileSync, writeFileSync } from 'node:fs'
import { buildPreview } from '/Users/chi/Coding/Private/learn-web/src/lib/runner.ts'
const root='/Users/chi/Coding/Private/learn-web/src/projects/band/', S=new URL('.',import.meta.url).pathname
const rd=f=>readFileSync(root+f,'utf8'), v='finished/de'
const b=await chromium.launch(); const p=await b.newPage(); p.on('console',m=>console.log(m.text())); p.on('pageerror',e=>console.log(e.message))
await p.setContent(buildPreview({html:rd(v+'/index.html').replace('id="frog"></button>','id="frog"></button><button class="player" id="goose"></button>'),css:'',js:rd('starter/de/script.js')},{js:rd('engine.js'),css:''},'de'))
const solo=process.argv[2]
const out=await p.evaluate(async(solo)=>{ const B=window.__band; if(solo) for(const k in B.beat) if(k!==solo) B.beat[k].fill(0)
 const buf=await B.render(10,4); return [0,1].map(c=>Array.from(buf.getChannelData(c)).map(x=>Math.round(x*32767)))},solo)
let peak=0,sq=0; for(const x of out[0]){peak=Math.max(peak,Math.abs(x)/32767);sq+=(x/32767)**2}
console.log(solo||'mix','peak',peak.toFixed(3),'rms',Math.sqrt(sq/out[0].length).toFixed(3))
const n=out[0].length,d=Buffer.alloc(44+n*4);d.write('RIFF');d.writeUInt32LE(36+n*4,4);d.write('WAVEfmt ',8);d.writeUInt32LE(16,16);d.writeUInt16LE(1,20);d.writeUInt16LE(2,22);d.writeUInt32LE(44100,24);d.writeUInt32LE(176400,28);d.writeUInt16LE(4,32);d.writeUInt16LE(16,34);d.write('data',36);d.writeUInt32LE(n*4,40)
for(let i=0;i<n;i++){for(const c of [0,1])d.writeInt16LE(Math.max(-32768,Math.min(32767,out[c][i])),44+i*4+c*2)} writeFileSync(S+(solo||'mix')+'.wav',d); await b.close()
