import { open, load, browser } from './lib.mjs'
const a = await open(load('starter/de'), 700, 540); await a.waitForTimeout(600); await a.screenshot({ path: 's-700.png' })
const b = await open(load('starter/de'), 360, 520); await b.waitForTimeout(600); await b.screenshot({ path: 's-360.png' })
const c = await open(load('finished/de'), 700, 540); await c.waitForTimeout(300); await c.click('#sleep'); await c.waitForTimeout(2200); await c.screenshot({ path: 'f-700n.png' })
const d = await open(load('finished/de'), 360, 520); await d.waitForTimeout(600); await d.screenshot({ path: 'f-360.png' })
await browser.close()
