import {launch,out} from './lib.mjs'
import {readFileSync} from 'node:fs'
const [,,name,cols,...f]=process.argv
const b=await launch(),p=await b.newPage({viewport:{width:1500,height:600}})
await p.setContent(`<div style="display:grid;grid-template-columns:repeat(${cols},1fr);gap:8px">`+f.map(x=>`<img style="width:100%" src="data:image/png;base64,${readFileSync(out+x+'.png','base64')}">`).join('')+'</div>')
await p.screenshot({path:out+name+'.png',fullPage:true});await b.close()
