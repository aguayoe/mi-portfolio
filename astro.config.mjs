import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://aguayoe.github.io',
  base: '/mi-portfolio',
  i18n: {
    defaultLocale: 'es',
    locales: ['es', 'en'],
    routing: { prefixDefaultLocale: false },
  },
});
