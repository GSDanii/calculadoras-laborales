// @ts-check
import { defineConfig } from 'astro/config';

// Sitio 100 % estático: los cálculos se hacen en el navegador.
export default defineConfig({
  site: 'https://nominalab.es',
  output: 'static',
});
