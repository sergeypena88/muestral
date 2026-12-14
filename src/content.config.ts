import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    summary: z.string(),
    category: z.string(),
    publishedAt: z.string(),
    readingTime: z.string(),
    author: z.string().default('Equipo de Metodología · Muestral'),
    sources: z.array(z.string()).default([]),
  }),
});

const glosario = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/glosario' }),
  schema: z.object({
    term: z.string(),
    shortDefinition: z.string(),
    category: z.string(),
    colombiaExample: z.string(),
    relatedTerms: z.array(z.string()).default([]),
  }),
});

export const collections = { blog, glosario };
