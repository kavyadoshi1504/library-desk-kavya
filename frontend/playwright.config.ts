import { defineConfig } from '@playwright/test';
const widths = { phone: 390, tablet: 768, desktop: 1280 };
export default defineConfig({
  testDir: './e2e',
  workers: 1,
  use: { baseURL: 'http://localhost:3000', trace: 'retain-on-failure' },
  projects: Object.entries(widths).map(([name, width]) => ({
    name,
    use: { viewport: { width, height: 900 } },
  })),
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000/login',
    reuseExistingServer: true,
  },
});
