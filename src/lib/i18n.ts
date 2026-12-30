export const langs = ['de', 'en'] as const
export type Lang = (typeof langs)[number]
/** A value written in both languages. */
export type L<T = string> = Record<Lang, T>

/** German lives at /, English at /en/. */
export const href = (lang: Lang, path: string) => (lang === 'de' ? path : `/en${path}`)
