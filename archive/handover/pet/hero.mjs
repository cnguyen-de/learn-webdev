import { open, load, browser } from './lib.mjs'
const c = await open(load('finished/de'), 700, 540); await c.waitForTimeout(4600); await c.click('#sleep'); await c.waitForTimeout(3900); await c.screenshot({ path: 'best-night.png' })
const d = await open(load('starter/de'), 700, 540); await d.mouse.move(250, 300); await d.waitForTimeout(500); await d.click('#feed'); await d.waitForTimeout(330); await d.screenshot({ path: 'best-day.png' })
await browser.close()
