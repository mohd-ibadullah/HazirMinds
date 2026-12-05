import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import structuredData from './src/lib/structured-data.mjs';
import lastmod from './src/data/lastmod.json' with { type: 'json' };

export default defineConfig({
  site: 'https://hazirminds.ai',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  integrations: [
    sitemap({
      // Dates come from scripts/lastmod.mjs.
      serialize(item) {
        const route = new URL(item.url).pathname.replace(/(?<=.)\/$/, '');
        if (lastmod[route]) item.lastmod = lastmod[route];
        return item;
      },
    }),
    structuredData(),
  ],
});
