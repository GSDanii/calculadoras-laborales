// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Sitio 100 % estático: los cálculos se hacen en el navegador.
export default defineConfig({
  site: 'https://nominalab.es',
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    sitemap({
      filter: (url) => !url.endsWith('/404/'),
    }),
  ],
});
