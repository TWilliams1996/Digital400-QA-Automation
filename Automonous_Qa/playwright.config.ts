import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  reporter: [['json', { outputFile: 'results.json' }], ['list']],
  use: {
    headless: true,
    screenshot: 'on',
    trace: 'on',
    launchOptions: {
      slowMo: 1000, }
  },
});