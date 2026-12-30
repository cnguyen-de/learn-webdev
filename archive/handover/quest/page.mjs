import {launch,out,open,code} from './lib.mjs'
const b=await launch()
for(const [n,u] of [['page-de','http://localhost:4321/projects/quest'],['page-en','http://localhost:4321/en/projects/quest']]){
 const p=await b.newPage({viewport:{width:1280,height:1000}}); p.on('pageerror',e=>console.log('PAGEERR',e.message))
 await p.goto(u); await p.waitForSelector('.cm-content',{timeout:20000}); await p.waitForTimeout(3500); await p.screenshot({path:out+n+'.png',fullPage:true}); await p.close()}
// holding keys, holding the mouse, reduced motion
let p=await open(b,code('starter/de')); await p.waitForTimeout(2000)
const pos=()=>p.evaluate(()=>{const s=document.querySelector('.me').style;return [parseFloat(s.left)/64,parseFloat(s.top)/64].map(v=>+v.toFixed(2)).join()})
console.log(await pos()); await p.keyboard.down('ArrowRight'); const seen=[];for(let i=0;i<8;i++){await p.waitForTimeout(100);seen.push(await pos())} await p.keyboard.up('ArrowRight'); console.log('hold',seen.join(' | ')); await p.waitForTimeout(400); console.log(await pos())
await p.mouse.move(80,270); await p.mouse.down(); await p.waitForTimeout(1500); console.log('mouse held',await pos()); await p.mouse.up(); await p.waitForTimeout(400); const a=await pos(); await p.waitForTimeout(400); console.log('stopped',a===await pos())
p=await open(b,code('finished/en'),700,540,{reducedMotion:'reduce'}); await p.waitForTimeout(800); await p.screenshot({path:out+'calm.png'})
await p.keyboard.press('ArrowRight'); await p.waitForTimeout(400); console.log('calm',await pos())
await b.close()
