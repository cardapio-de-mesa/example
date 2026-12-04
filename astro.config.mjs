import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  redirects: {
    '/': { destination: '/exemplo/', status: 302 },
  },
});
