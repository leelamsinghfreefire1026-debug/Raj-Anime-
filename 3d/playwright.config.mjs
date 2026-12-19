import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: '.',
  testMatch: 'smoke.spec.mjs',
  reporter: 'list',
  timeout: 60000,
  use: { headless: true, acceptDownloads: true, launchOptions: {
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl']
  } },
  outputDir: 'test-results'
});
