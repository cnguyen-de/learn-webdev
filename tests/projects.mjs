/**
 * Proves every project's missions work, in the same sandbox students use:
 *  - no check passes on the untouched starter
 *  - every check passes on the finished version
 *  - neither version throws an error
 * Usage: node tests/projects.mjs [project-id]
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { chromium } from 'playwright'
import { buildPreview } from '../src/lib/runner.ts'

const root = new URL('../src/projects/', import.meta.url)
const read = (path) => (existsSync(new URL(path, root)) ? readFileSync(new URL(path, root), 'utf8') : '')
const code = (dir) => ({ html: read(`${dir}/index.html`), css: read(`${dir}/style.css`), js: read(`${dir}/script.js`) })

const only = process.argv[2]
const ids = readdirSync(root).filter((id) => existsSync(new URL(`${id}/project.ts`, root)) && (!only || id === only))
const browser = await chromium.launch()
let failures = 0
const report = (ok, text) => {
  if (!ok) failures++
  console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${text}`)
}

for (const id of ids) {
  console.log(id)
  const { default: project } = await import(new URL(`${id}/project.ts`, root))
  const engine = { js: read(`${id}/engine.js`), css: read(`${id}/engine.css`) }
  for (const version of ['starter/de', 'starter/en', 'finished/de', 'finished/en']) {
    const lang = version.slice(-2)
    const files = code(`${id}/${version}`)
    const page = await browser.newPage({ viewport: { width: 720, height: 560 } })
    await page.setContent('<iframe sandbox="allow-scripts" style="border:0;width:700px;height:540px"></iframe>')
    const results = await page.evaluate(
      async ({ doc, files, missions }) => {
        const frame = document.querySelector('iframe')
        const errors = []
        const waiting = new Map()
        addEventListener('message', ({ data }) => {
          if (data.type === 'error') errors.push(`${data.text} (line ${data.line})`)
          if (data.type === 'checked') waiting.get(data.id)(data.ok)
          if (data.type === 'ready') waiting.get('ready')()
        })
        const load = () =>
          new Promise((resolve) => {
            waiting.set('ready', resolve)
            frame.srcdoc = doc
          })
        const checks = {}
        for (const { id, check } of missions) {
          await load() // fresh page per check, exactly like the app
          checks[id] = await new Promise((resolve) => {
            waiting.set(id, resolve)
            setTimeout(() => resolve(false), 6000)
            frame.contentWindow.postMessage({ type: 'check', id, src: check, code: files }, '*')
          })
        }
        return { checks, errors }
      },
      {
        doc: buildPreview(files, engine, lang),
        files,
        missions: project.missions,
      },
    )
    const want = version.startsWith('finished')
    for (const [mission, ok] of Object.entries(results.checks)) report(ok === want, `${version}: ${mission} is ${ok ? 'done' : 'open'}`)
    report(results.errors.length === 0, `${version}: no errors ${results.errors.join('; ')}`)
    await page.close()
  }
}
await browser.close()
console.log(failures ? `${failures} problem(s)` : 'All good')
process.exit(failures ? 1 : 0)
