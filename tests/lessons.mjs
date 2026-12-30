/**
 * Plays every widget of every lesson to the end, like a student would, and checks that every checkpoint is reached.
 * Also checks that Fuchsi appears at most twice per lesson, hidden hints included.
 * Usage: node tests/lessons.mjs [lesson-id]   (needs `pnpm build && pnpm preview`)
 */
import { chromium } from 'playwright'
import { codeSteps } from '../src/lib/codeSteps.ts'

const BASE = process.env.BASE_URL ?? 'http://localhost:4321'
const only = process.argv[2]
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

const quiz = async (page) => {
  const box = page.locator('section[aria-label="Test yourself"]')
  await box.scrollIntoViewIfNeeded()
  const go = { name: /Next question|Show result/ }
  // Skip question 1 at first: the quiz has to come back to it.
  await box.getByRole('button', { name: 'Question 2' }).click()
  for (let q = 0; q < 5; q++) {
    for (const option of await box.locator('.grid button').all()) {
      await option.click()
      if (await box.getByRole('button', go).count()) break
    }
    await box.getByRole('button', go).click()
  }
  // Going back shows the answers given before.
  await box.getByRole('button', { name: 'Question 3, solved' }).click()
  await box.getByText('Correct.').waitFor()
  await box.getByRole('button', go).click()
  await box.getByText('right on the first try').waitFor()
}
const slide = (range, value) => range.fill(String(value))
const editor = async (page, find, replace) => {
  const code = page.locator('.cm-content')
  await code.scrollIntoViewIfNeeded()
  const text = (await code.locator('.cm-line').allInnerTexts()).map((l) => l.replace(/\n$/, '')).join('\n')
  await code.fill(replace(text))
}

const widget = (page, title) => page.locator(`section[aria-label="${title}"]`)

/** Types the solution of every step and moves on. */
const steps = async (page, title, id) => {
  const box = widget(page, title)
  for (const step of codeSteps[id].en.steps) {
    await editor(box, null, () => step.solution)
    await box.getByText('Correct.').waitFor()
    await box.getByRole('button', { name: 'Next', exact: true }).click()
  }
  await box.getByText('You’ve solved all').waitFor()
}

const PLAY = {
  async journey(page) {
    const trip = widget(page, 'Pressing Enter, in slow motion')
    await trip.getByRole('button', { name: 'Press Enter' }).click()
    for (let i = 0; i < 7; i++) await trip.getByRole('button', { name: 'Next step' }).click()
    const dns = widget(page, 'Ask DNS yourself')
    for (const name of ['google.com', 'google.com', 'youtube.com', 'this-class-does-not-exist.com']) {
      await dns.getByLabel('Domain').fill(name)
      await page.keyboard.press('Enter')
    }
    for (const part of ['https://', 'www.google.com', ':443', '/search', '?q=museum']) await widget(page, 'Taking a URL apart').getByRole('button', { name: part, exact: true }).click()
  },
  async secure(page) {
    for (const port of [443, 25565, 25, 80, 22]) await page.getByRole('button', { name: `Port ${port},` }).click()
    for (const mode of ['http://', 'https://']) {
      await page.getByRole('button', { name: mode, exact: true }).click()
      await page.getByRole('button', { name: 'Log in', exact: true }).click()
      await wait(4000)
    }
    for (const name of ['Send without numbers', 'Send with numbers', 'Packet 3', 'Packet 7']) await page.getByRole('button', { name, exact: true }).click()
    await page.getByRole('button', { name: 'Start over' }).waitFor()
  },
  async html(page) {
    for (const tag of ['h1', 'p', 'button', 'li', 'strong']) await widget(page, 'The same text, five tags').getByRole('button', { name: tag, exact: true }).click()
    const writer = widget(page, 'Opening and closing')
    for (const html of ['<p>We meet at 8 am</p>', '<h1>Class trip</h1>', '<img src="/img/harbour.svg" alt="Ship">', '<p>Monday<br>Central Station</p>', '<button>Sign up</button>']) {
      await writer.getByLabel('Your HTML').fill(html)
      await writer.getByRole('button', { name: 'Next' }).click()
    }
    const tree = widget(page, 'Code and elements')
    for (const line of ['<section>', '<button>', '<main>']) {
      await tree.getByRole('button', { name: line }).click()
      await tree.getByRole('button', { name: 'Next', exact: true }).click()
    }
    const trip = (list) => `<h1>Hamburg</h1>\n<img src="/img/city.svg" alt="City">\n<ul>\n<li>a</li>\n<li>b</li>\n<li>c</li>\n${list}\n<a href="https://en.wikipedia.org/wiki/Hamburg">More</a>`
    await editor(page, null, () => trip('<section></section>\n</ul>'))
    await page.getByText('Line 7: <section> can’t go directly inside <ul>').waitFor()
    await page.getByText('Almost there. Fix the mistake').waitFor()
    await editor(page, null, () => trip('</ul>'))
    await wait(2500)
  },
  async css(page) {
    for (const part of ['.arrow (Selector)', '} (Curly braces)', 'background (Property)', '50% (Value)', ': (Colon and semicolon)']) await widget(page, 'Taking a CSS rule apart').getByRole('button', { name: part, exact: true }).last().click()
    for (const v of ['gold', '40px', '50%', 'black', '1.3']) await widget(page, 'Design a card for the class trip').getByRole('button', { name: v, exact: true }).click()
    for (const s of ['li', '.new', '#highlight', 'li.new', '.plan li']) {
      await page.getByLabel('Your selector').fill(s)
      await page.getByRole('button', { name: 'Next round' }).click()
    }
    await page.getByLabel('Your selector').waitFor({ state: 'detached' })
  },
  async box(page) {
    const model = widget(page, 'The box model')
    for (const [part, says] of [['content', '100px wide'], ['padding', 'between the content and the border'], ['margin', 'doesn’t count']]) {
      await model.locator(`[data-layer=${part}]`).hover({ position: { x: 3, y: 3 } })
      await model.getByText(says).waitFor()
    }
    const box = model.locator('input')
    await slide(box.nth(0), 30)
    await slide(box.nth(1), 4)
    const css = (last) => `body { padding: 24px; background: lightblue; }\nli { margin: 10px; padding: 12px; background: white; }\nimportant { background: gold; }\n${last}`
    await editor(page, null, () => css(''))
    await page.getByText('style.css, Line 3: HTML has no element called “important”').waitFor()
    await editor(page, null, () => css('button { border-radius: 20px; }').replace('important {', '.important {'))
    await page.getByRole('button', { name: 'index.html' }).click()
    await editor(page, null, (code) => code.replace('<li>', '<li class="important">'))
    await wait(2500)
  },
  async js(page) {
    const trace = async (name) => {
      const box = widget(page, name), go = box.getByRole('button', { name: /Run the first line|Next line|Next program/, disabled: false })
      while (!(await box.getByRole('button', { name: 'Start over' }).count())) {
        if (await go.count()) await go.click()
        // No way on: a question is open. Try the options until one is right.
        else for (const option of await box.locator('.flex-wrap > button').all()) {
          await option.click()
          if (await box.getByText('Correct.').count()) break
        }
      }
    }
    await trace('Code line by line')
    await trace('When does a function run?')
    await steps(page, 'Now you write the code', 'write')
  },
  async dom(page) {
    const lab = widget(page, 'Connect an event to a function')
    for (const trick of ['ringBell', 'turn', 'paint']) {
      await lab.locator('select').nth(1).selectOption(trick)
      await lab.getByRole('button').click({ force: true })
    }
    const dom = widget(page, 'Change a finished page')
    for (const line of ["const title = document.querySelector('h1')", "title.textContent = '10a'", "document.querySelector('.ad').remove()", "document.body.classList.add('dark')", "document.querySelector('#countdown').textContent = 0"]) {
      await dom.getByLabel('Line of JavaScript').fill(line)
      await page.keyboard.press('Enter')
      await dom.getByText(line).waitFor()
    }
    await steps(page, 'Click by click', 'clicks')
    await editor(widget(page, 'Where should the class go?'), null, (code) => code.replace('votes = votes + 1', "voted = !voted\n  votes = voted ? votes + 1 : votes - 1\n  button.classList.toggle('voted', voted)\n  message.textContent = voted ? 'Thanks' : 'Do you want to go?'"))
    await wait(2500)
  },
  async motion(page) {
    const frames = widget(page, 'Frames per second').locator('input')
    await slide(frames.nth(0), 60)
    await slide(frames.nth(1), 8)
    const lab = widget(page, 'Jump physics')
    const jump = async (power, gravity) => {
      await slide(lab.locator('input').nth(0), power)
      await slide(lab.locator('input').nth(1), gravity)
      await lab.getByRole('button', { name: 'Jump!' }).click()
      await lab.getByRole('status').filter({ hasText: /\w/ }).waitFor({ timeout: 6000 })
    }
    await jump(13, 0.5)
    await jump(9, 0.2)
    await page.getByRole('button', { name: /Move the player/ }).focus()
    for (let i = 0; i < 26; i++) await page.keyboard.press('ArrowRight')
    for (let i = 0; i < 12; i++) await page.keyboard.press('ArrowDown')
  },
}

const browser = await chromium.launch()
const results = await Promise.all(
  Object.entries(PLAY).filter(([id]) => !only || id === only).map(async ([id, play]) => {
    const page = await (await browser.newContext({ viewport: { width: 1100, height: 900 } })).newPage()
    page.setDefaultTimeout(9000)
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
    try {
      await page.goto(`${BASE}/en/lessons/${id}`)
      // Islands hydrate when seen, so visit the whole page once.
      for (let y = 0; y < (await page.evaluate(() => document.body.scrollHeight)); y += 500) {
        await page.evaluate((top) => scrollTo({ top, behavior: 'instant' }), y)
        await wait(120)
      }
      await wait(500)
      await play(page)
      await quiz(page)
      await wait(300)
      const foxes = await page.locator('main [data-fuchsi]').count()
      if (foxes > 2) errors.push(`Fuchsi appears ${foxes} times, at most 2 allowed`)
    } catch (e) {
      errors.push(e.message.split('\n').slice(0, 3).join(' '))
    }
    const steps = await page.getByRole('img', { name: /done$/ }).first().getAttribute('aria-label').catch(() => '?')
    const [got, all] = steps.split(/\D+/)
    const ok = got === all && !errors.length
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${id}: ${steps} ${errors.join(' | ')}`)
    return ok
  }),
)
await browser.close()
process.exit(results.every(Boolean) ? 0 : 1)
