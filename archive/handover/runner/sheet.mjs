// node sheet.mjs out.png width img...
import { chromium } from '/Users/chi/Coding/Private/learn-web/node_modules/playwright/index.mjs'
import { readFileSync } from 'node:fs'
const [,, out, w, ...imgs] = process.argv
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1400, height: 400 } })
await p.setContent(`<body style="margin:0;display:flex;flex-wrap:wrap;gap:8px;background:#888">${imgs.map(i => `<img width=${w} src="data:image/png;base64,${readFileSync(i).toString('base64')}">`).join('')}`)
await p.waitForTimeout(300); await p.screenshot({ path: out, fullPage: true }); await b.close()
