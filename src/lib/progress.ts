import { useLocalStorage } from '@vueuse/core'
import type { Code } from './runner.ts'

export interface Progress {
  /** lesson id -> ids of finished checkpoints */
  lessons: Record<string, string[]>
  /** project id -> ids of finished missions */
  missions: Record<string, string[]>
  /** playground id -> the student's own code */
  code: Record<string, Code>
  sound: boolean
}

const empty = (): Progress => ({ lessons: {}, missions: {}, code: {}, sound: true })
const PREFIX = 'WWW1.'

/** Module-level, so every Vue island on the page shares the same reactive state. */
export const progress = useLocalStorage<Progress>('wild-wide-web', empty, { mergeDefaults: true })

function mark(group: Record<string, string[]>, key: string, id: string) {
  const list = (group[key] ??= [])
  if (!list.includes(id)) list.push(id)
}
export const markCheckpoint = (lesson: string, id: string) => mark(progress.value.lessons, lesson, id)
export const markMission = (project: string, id: string) => mark(progress.value.missions, project, id)

async function pipe(data: Uint8Array<ArrayBuffer>, stream: CompressionStream | DecompressionStream) {
  return new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(stream)).arrayBuffer())
}

/** Progress as one line of text that survives being pasted into a chat or an email. */
export async function exportProgress(): Promise<string> {
  const json = new TextEncoder().encode(JSON.stringify(progress.value))
  const zipped = await pipe(json, new CompressionStream('deflate-raw'))
  let bin = ''
  for (const b of zipped) bin += String.fromCharCode(b)
  return PREFIX + btoa(bin).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

function idLists(v: unknown): Record<string, string[]> {
  if (!isRecord(v)) return {}
  return Object.fromEntries(
    Object.entries(v).map(([k, ids]) => [k, Array.isArray(ids) ? ids.filter((i) => typeof i === 'string') : []]),
  )
}

/** Reads a pasted code without applying it. Throws when the text is not a progress code. */
export async function parseProgress(text: string): Promise<Progress> {
  const clean = text.replace(/\s/g, '')
  if (!clean.startsWith(PREFIX)) throw new Error('not a progress code')
  const bin = atob(clean.slice(PREFIX.length).replaceAll('-', '+').replaceAll('_', '/'))
  const json = await pipe(
    Uint8Array.from(bin, (c) => c.charCodeAt(0)),
    new DecompressionStream('deflate-raw'),
  )
  const data: unknown = JSON.parse(new TextDecoder().decode(json))
  if (!isRecord(data)) throw new Error('not a progress code')
  const code: Progress['code'] = {}
  for (const [id, c] of Object.entries(isRecord(data.code) ? data.code : {})) {
    if (isRecord(c)) code[id] = { html: String(c.html ?? ''), css: String(c.css ?? ''), js: String(c.js ?? '') }
  }
  return { lessons: idLists(data.lessons), missions: idLists(data.missions), code, sound: data.sound !== false }
}
