import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'

/** One MDX file per lesson and language: de/journey.mdx, en/journey.mdx. Titles live in src/lib/lessons.ts. */
export const collections = {
  lessons: defineCollection({ loader: glob({ pattern: '**/*.mdx', base: './src/content/lessons' }) }),
}
