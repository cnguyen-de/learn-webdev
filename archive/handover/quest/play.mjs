import {launch,open,code,out} from './lib.mjs'
const b=await launch()
const shot=(p,n)=>p.screenshot({path:out+n+'.png'})
const settle=async p=>{let a='';for(let i=0;i<60;i++){await p.waitForTimeout(250);const n=await p.evaluate(()=>{const s=document.querySelector('.me').style;return s.left+s.top+document.querySelector('.world').style.transform});if(n===a)break;a=n}}
const tap=async(p,name,ms=1200)=>{for(let i=0;i<8&&await p.evaluate(()=>!document.querySelector('#dialogue').hidden);i++){await p.locator('#words').click({force:true});await p.waitForTimeout(80)}await settle(p);const q=await p.evaluate(n=>{const c=islandTest.cells(n)[0];if(!c)return;const r=(c.spot||c.el).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]},name);if(!q)return console.log('no',name);
 const v=p.viewportSize(); if(q[0]<5||q[1]<60||q[0]>v.width-5||q[1]>v.height-60){await p.evaluate(()=>document.querySelector('.tool').click());await settle(p);const r=await p.evaluate(n=>{const c=islandTest.cells(n)[0];const r=(c.spot||c.el).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]},name);await p.mouse.click(...r);await p.evaluate(()=>document.querySelector('.tool').click())} else await p.mouse.click(...q); await settle(p); await p.waitForTimeout(ms)}
const say=p=>p.evaluate(()=>document.querySelector('#dialogue').hidden?'(closed)':document.querySelector('#who').textContent+': '+document.querySelector('#words').textContent)
let p=await open(b,code('starter/de')); await p.waitForTimeout(2600)
await tap(p,'Gerda',1500); await shot(p,'s1'); console.log(await say(p))
await tap(p,'spoon',300); await shot(p,'s2'); console.log('bag',await p.evaluate(()=>bag.join()))
await tap(p,'Bruno',900); await shot(p,'s3'); console.log(await say(p),'bag',await p.evaluate(()=>bag.join()))
await tap(p,'door',1800); await shot(p,'s4'); console.log(await say(p)); await p.close()
p=await open(b,code('finished/de')); await p.waitForTimeout(3000)
await p.evaluate(()=>document.querySelector('#dance').click()); await p.waitForTimeout(700); await shot(p,'f1'); await p.evaluate(()=>document.querySelector('#dance').click())
await tap(p,'Fred',1800); await shot(p,'f2'); console.log(await say(p))
await tap(p,'Pip',1800); await shot(p,'f3'); console.log(await say(p))
await tap(p,'key',300); await tap(p,'shell',300); console.log('bag',await p.evaluate(()=>bag.join()),await p.locator('#count').textContent())
await tap(p,'door',1800); await shot(p,'f4'); console.log(await say(p))
await tap(p,'lighthouse',2600); await shot(p,'f5'); console.log(await say(p))
await p.waitForTimeout(4000); await shot(p,'f6')
p=await open(b,code('starter/de'),360,520,{hasTouch:true,isMobile:true}); await p.waitForTimeout(2800); await shot(p,'m1'); await tap(p,'Bruno',2500); await shot(p,'m2')
p=await open(b,code('finished/de'),340,480,{hasTouch:true,isMobile:true}); await p.waitForTimeout(700); await shot(p,'m3');await p.waitForTimeout(2300);await tap(p,'Fred',2500); await shot(p,'m4')
await b.close()
