/** Export on one "device", import on another, and refuse broken codes. Needs `pnpm build && pnpm preview`. */
import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const BASE = process.env.BASE_URL ?? 'http://localhost:4321'
const browser = await chromium.launch()
const device = async () => {
  const page = await (await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'] })).newPage()
  page.setDefaultTimeout(8000)
  await page.goto(`${BASE}/en/`)
  await page.waitForTimeout(600)
  return page
}
const saved = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('wild-wide-web')))
const [a, b] = await Promise.all([device(), device()])

const state = { lessons: { html: ['tags', 'page'] }, missions: { pet: ['fur'] }, code: { 'html-page-en': { html: '<h1>Fuchsi süß 🦊</h1>', css: '', js: '' } }, sound: false }
await a.evaluate((s) => localStorage.setItem('wild-wide-web', JSON.stringify(s)), state)
await a.reload()
await a.waitForTimeout(600)
await a.getByRole('button', { name: 'Progress' }).click()
await a.getByRole('button', { name: 'Copy code' }).click()
await a.getByRole('button', { name: 'Copied!' }).waitFor()
const code = await a.evaluate(() => navigator.clipboard.readText())
assert.match(code, /^WWW1\.[\w-]+$/)

await b.getByRole('button', { name: 'Progress' }).click()
for (const bad of ['hello', code.slice(0, 40)]) {
  await b.getByRole('textbox').fill(bad)
  await b.getByRole('button', { name: 'Check code' }).click()
  await b.getByRole('alert').waitFor()
}
assert.deepEqual((await saved(b))?.lessons ?? {}, {}, 'a broken code must not change anything')
await b.getByRole('textbox').fill(`  ${code.slice(0, 30)}\n${code.slice(30)} `)
await b.getByRole('button', { name: 'Check code' }).click()
await b.getByText('Completed steps: 2. Completed missions: 1.').waitFor()
await b.getByRole('button', { name: 'Yes, replace it' }).click()
await b.waitForTimeout(1200)
assert.deepEqual(await saved(b), state)
console.log(`ok   progress travels between devices (${code.length} characters)`)
await browser.close()
