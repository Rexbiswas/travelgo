import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  testIgnore: ['**/backend/**'],
  timeout: 45000,
  retries: 0,
  use: {
    baseURL: process.env.BASE_URL || 'http://localhost:3000',
    channel: 'chrome',
    headless: true,
    viewport: { width: 1536, height: 1024 },
  },
  reporter: [['list']],
});
