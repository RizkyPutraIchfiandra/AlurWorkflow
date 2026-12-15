import { defineConfig } from '@playwright/test';

const local = process.env.ALUR_LOCAL_DB === 'test';
const port = local ? 3113 : 3112;
const baseURL = `http://127.0.0.1:${port}`;
export default defineConfig({
  testDir: 'tests',
  testMatch: local ? '**/accounts.spec.ts' : '**/*.spec.ts',
  testIgnore: local ? [] : ['**/accounts.spec.ts'],
  workers: 1,
  use: { baseURL, channel: process.env.CI ? undefined : 'chrome' },
  webServer: {
    command: `npm run start -- --port ${port}`,
    url: baseURL,
    env: { ALUR_TEST: local ? '' : '1', SUPABASE_URL: '', SUPABASE_PUBLISHABLE_KEY: '' },
  },
});
