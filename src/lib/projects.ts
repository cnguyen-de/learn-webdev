import type { L, Lang } from './i18n.ts'
import type { Code, Engine, FileKey } from './runner.ts'

export interface Mission {
  id: string
  title: L
  /** One or two playful sentences: why would I want this? */
  story: L
  /** Which tab the student edits. */
  file: FileKey
  /** The web idea practised, e.g. "CSS animation". */
  concept: L
  minutes: number
  /** Not needed to finish the project. */
  bonus?: boolean
  /** Short instructions. `backticks` become code. */
  steps: L<string[]>
  hint: L
  /** The answer, shown only on request. */
  solution: L
  /**
   * Body of a function run inside the student's page. Gets `code` ({html, css, js})
   * and must return (or resolve to) true once the mission is done.
   */
  check: string
}

export interface ProjectInfo {
  id: string
  title: L
  tagline: L
  /** What you build, in two sentences. */
  pitch: L
  /** Background colour of the project's page. Dark ink text must be readable on it. */
  color: string
  missions: Mission[]
  /** Open-ended ideas once all missions are done. */
  ideas: L<string[]>
}

/** `{de, en}` fields picked down to one language. */
type Localized<T> = {
  [K in keyof T]: T[K] extends L<infer V> ? V : T[K] extends Mission[] ? Localized<Mission>[] : T[K]
}

export interface Project extends Localized<ProjectInfo> {
  lang: Lang
  starter: Code
  finished: Code
  engine: Engine
}

const infos = import.meta.glob<{ default: ProjectInfo }>('../projects/*/project.ts', { eager: true })
const files = import.meta.glob<string>('../projects/*/**/*.{html,css,js}', {
  eager: true,
  query: '?raw',
  import: 'default',
})

const file = (path: string) => files[`../projects/${path}`] ?? ''
const code = (dir: string): Code => ({
  html: file(`${dir}/index.html`),
  css: file(`${dir}/style.css`),
  js: file(`${dir}/script.js`),
})

export function getProjects(lang: Lang): Project[] {
  return Object.values(infos).map(({ default: p }) => ({
    id: p.id,
    lang,
    color: p.color,
    title: p.title[lang],
    tagline: p.tagline[lang],
    pitch: p.pitch[lang],
    ideas: p.ideas[lang],
    missions: p.missions.map((m) => ({
      ...m,
      title: m.title[lang],
      story: m.story[lang],
      concept: m.concept[lang],
      steps: m.steps[lang],
      hint: m.hint[lang],
      solution: m.solution[lang],
    })),
    starter: code(`${p.id}/starter/${lang}`),
    finished: code(`${p.id}/finished/${lang}`),
    engine: { js: file(`${p.id}/engine.js`), css: file(`${p.id}/engine.css`) },
  }))
}
