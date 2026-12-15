import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:3112';
export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.spec.ts',
  workers: 1,
  use: { baseURL, channel: process.env.CI ? undefined : 'chrome' },
  webServer: {
    command: 'npm run start -- --port 3112',
    url: baseURL,
    env: { ALUR_TEST: '1', SUPABASE_URL: '', SUPABASE_PUBLISHABLE_KEY: '' },
  },
});
