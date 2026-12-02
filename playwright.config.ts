import { defineConfig } from '@playwright/test';

const preview = 'http://127.0.0.1:4324';
const externalPreview = process.env.PLAYWRIGHT_TEST_BASE_URL;

export default defineConfig({
  testDir: './tests',
  use: { baseURL: externalPreview ?? preview },
  webServer: externalPreview ? undefined : {
    command: 'node ./node_modules/astro/bin/astro.mjs preview --host 127.0.0.1 --port 4324',
    url: preview,
    reuseExistingServer: false,
  },
});
