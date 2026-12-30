/**
 * Proves every project's missions work, in the same sandbox students use:
 *  - no check passes on the untouched starter
 *  - every check passes on the finished version
 *  - neither version throws an error
 *  - all of this also holds for the complete files shown at the end, and they run from a plain folder
 * Usage: node tests/projects.mjs [project-id]
 */
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { allFiles, engineOf, inLanguage } from '../src/lib/fullProject.ts'
import { buildPreview, buildProject, buildStandalone } from '../src/lib/runner.ts'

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
  const versions = ['starter/de', 'starter/en', 'finished/de', 'finished/en'].flatMap((v) => [[v, false], [v, true]])
  await Promise.all(versions.map(async ([version, full]) => {
    const lang = version.slice(-2)
    const extras = project.extraFiles.map((name) => ({ name, type: name.split('.').pop(), text: inLanguage(read(`${id}/${name}`), lang) }))
    const name = full ? `${version}, complete files` : version
    const files = code(`${id}/${version}`)
    const all = allFiles(inLanguage(read(`${id}/page.html`), lang).replace('{{lang}}', lang).replace('{{title}}', project.title[lang]), files, extras)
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
        doc: full ? buildProject(all) : buildPreview(files, engineOf(extras), lang),
        files,
        missions: project.missions,
      },
    )
    const want = version.startsWith('finished')
    for (const [mission, ok] of Object.entries(results.checks)) report(ok === want, `${name}: ${mission} is ${ok ? 'done' : 'open'}`)
    report(results.errors.length === 0, `${name}: no errors ${results.errors.join('; ')}`)
    await page.close()
    if (!full) return

    // The way a student would keep it: all files in a folder, or everything in one file.
    const folder = mkdtempSync(join(tmpdir(), 'project-'))
    for (const f of all) writeFileSync(join(folder, f.name), f.text)
    writeFileSync(join(folder, 'one.html'), buildStandalone(all))
    for (const start of ['index.html', 'one.html']) {
      const own = await browser.newPage({ viewport: { width: 1000, height: 800 } })
      const errors = []
      own.on('pageerror', (e) => errors.push(e.message))
      own.on('requestfailed', (r) => errors.push(r.url()))
      await own.goto(`file://${join(folder, start)}`)
      await own.locator('button').first().click()
      await own.waitForTimeout(500)
      report(!errors.length, `${name}: ${start} runs from a folder ${errors.join('; ')}`)
      await own.close()
    }
    rmSync(folder, { recursive: true })
  }))
}
await browser.close()
console.log(failures ? `${failures} problem(s)` : 'All good')
process.exit(failures ? 1 : 0)
