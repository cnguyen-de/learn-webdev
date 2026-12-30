// Pastes each mission's solution alone into the starter (both languages) and runs its check. Also tries typical mistakes.
import {launch,open,code} from './lib.mjs'
import project from '/Users/chi/Coding/Private/learn-web/src/projects/quest/project.ts'
const b=await launch()
const row=(js,marker,line)=>js.split('\n').map(l=>/^  '.{20}',$/.test(l)&&l.includes(marker)?line:l).join('\n')
const mapLine=s=>s.split('\n').find(l=>/^  '.{20}',$/.test(l))
const after=(t,find,add)=>{const i=t.indexOf(find);if(i<0)throw find;const e=t.indexOf('\n',i);return t.slice(0,e+1)+add+'\n'+t.slice(e+1)}
const use={
 bridge:(c,s)=>{c.js=row(c.js,'@',mapLine(s))},
 night:(c,s)=>{c.css=c.css.replace(/#sky \{[^}]*\}/,()=>s)},
 neighbour:(c,s)=>{c.js=row(c.js,'B',mapLine(s));c.js=c.js.replace("\n}\n\nstartGame",()=>'\n'+s.split('\n')[1]+"\n}\n\nstartGame")},
 dance:(c,s)=>{const [h,j]=s.split('\n\n');c.html=after(c.html,'<h1>',h);c.js+='\n'+j},
 tile:(c,s)=>{const [t,m,css]=s.split('\n\n');c.js=row(c.js,'~~..T..',mapLine(m));c.js=after(c.js,"'s': 'spoon'",t);c.css+='\n'+css},
 shells:(c,s)=>{const [h,j]=s.split('\n\n');c.html=after(c.html,'<h1>',h);c.js+='\n'+j},
 gate:(c,s)=>{c.js=row(c.js,'G',mapLine(s));const rule=s.slice(s.indexOf('whenHero'));c.js=c.js.replace(/whenHeroMeets\('door'[\s\S]*?\n\}\)/,()=>rule)},
}
let all
for(const lang of ['de','en']){ all=code('starter/'+lang)
 for(const m of project.missions){ const c=code('starter/'+lang); use[m.id](c,m.solution[lang]); const p=await open(b,c)
  const run=(p,c)=>p.evaluate(([src,c])=>new Function('code',src)(c),[m.check,c])
  console.log(lang,m.id,await run(p,c)); await p.context().close()
  use[m.id](all,m.solution[lang]) }
 const p=await open(b,all); for(const m of project.missions) console.log(lang,'all together',m.id,await p.evaluate(([src,c])=>new Function('code',src)(c),[m.check,all])); await p.context().close() }
// the simple step versions and other correct answers
const alt=async(name,id,f)=>{const c=code('starter/de');f(c);const p=await open(b,c);console.log('alt',name,await p.evaluate(([src,c])=>new Function('code',src)(c),[project.missions.find(m=>m.id===id).check,c]));await p.context().close()}
await alt('night plain','night',c=>c.css=c.css.replace('transparent;','rgb(15 25 80 / 60%);'))
await alt('unstyled tile stays open (false)','tile',c=>{c.js=c.js.replace("'s': 'spoon'","'x': 'pudding', 's': 'spoon'").replace('~~..T......o','~~..T..xx..o')})
await alt('pudding','tile',c=>{c.js=c.js.replace("'s': 'spoon'","'x': 'pudding', 's': 'spoon'").replace('~~..T......o','~~..T..xx..o');c.css+='.pudding{background:#5b3420}'})
await alt('party button','dance',c=>{c.html=c.html.replace('</h1>','</h1><button>x</button>');c.js+="\ndocument.querySelector('header button').addEventListener('click', party)"})
await alt('sand bridge','bridge',c=>c.js=c.js.replace(',,~~,P',',,,,,P'))
console.log('--- mistakes: friendly messages expected')
const bad=async(name,f)=>{console.log('*',name);const c=code('starter/de');f(c);const p=await open(b,c);await p.waitForTimeout(500);await p.context().close()}
await bad('unknown letter',c=>c.js=c.js.replace('~~..T......o','~~..T..Q...o'))
await bad('dragon',c=>c.js=c.js.replace("hero = 'fox'","hero = 'dragon'"))
await bad('rule typo',c=>c.js+="\nwhenHeroMeets('Door', party)")
await bad('no function',c=>c.js+="\nwhenHeroMeets('door')")
await bad('no @, uneven rows',c=>c.js=c.js.replace('@','.').replace("'~~~~,,o,~~~~~~~~~~~~'","'~~~~,,o,~'"))
await bad('space in tile name',c=>c.js=c.js.replace("'s': 'spoon'","'x': 'hot lava', 's': 'spoon'").replace('~~..T......o','~~..T..xx..o'))
await b.close()
