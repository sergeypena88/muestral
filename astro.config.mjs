import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Static SSG output deploys directly to Cloudflare Pages with zero cold starts
// and delivers 100% pre-rendered semantic HTML for Googlebot, Google AI Mode,
// OAI-SearchBot (ChatGPT Search), and PerplexityBot.
// If dynamic SSR endpoints or server actions are added later, add `@astrojs/cloudflare`.
export default defineConfig({
  site: 'https://muestral.co',
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
  integrations: [
    sitemap({
      i18n: {
        defaultLocale: 'es',
        locales: {
          es: 'es-CO',
        },
      },
    }),
  ],
});
