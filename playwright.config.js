import { defineConfig, devices } from '@playwright/test';

// Tests the built site, so run `npm run build` first. Set CHROME_PATH to use a
// browser you already have instead of `npx playwright install chromium`.
const launchOptions = process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {};

export default defineConfig({
  testDir: 'e2e',
  use: { baseURL: 'http://localhost:4173', launchOptions },
  webServer: { command: 'npm run preview', url: 'http://localhost:4173', reuseExistingServer: true },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'phone', use: { ...devices['Pixel 7'] } },
  ],
});
