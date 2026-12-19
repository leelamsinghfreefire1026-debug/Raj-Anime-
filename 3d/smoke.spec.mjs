import { test, expect } from '@playwright/test';

test('3D scene renders, timeline seeks, playback controls work and WebM records', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  await page.goto('http://127.0.0.1:4173/3d/', { waitUntil: 'networkidle' });
  await expect(page).toHaveTitle(/Naruto vs Itachi/i);
  const canvas = page.locator('#scene');
  await expect(canvas).toBeVisible();
  await page.waitForTimeout(1200);
  const canvasState = await canvas.evaluate(el => {
    const gl = el.getContext('webgl2') || el.getContext('webgl');
    if (!gl) return { webgl: false, width: el.width, height: el.height };
    const pixels = new Uint8Array(4 * 16 * 16);
    gl.readPixels(0, 0, 16, 16, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    return { webgl: true, width: el.width, height: el.height,
      nonBlack: pixels.some((v, i) => i % 4 !== 3 && v > 12) };
  });
  expect(canvasState.webgl, 'WebGL context should initialize').toBeTruthy();
  expect(canvasState.width).toBeGreaterThan(0);
  expect(canvasState.height).toBeGreaterThan(0);
  expect(canvasState.nonBlack, 'Canvas should contain rendered scene pixels').toBeTruthy();
  await page.screenshot({ path: 'test-results/scene-start.png', fullPage: true });

  const timeline = page.locator('#timeline');
  await timeline.evaluate(el => {
    el.value = '5.2';
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await expect(page.locator('#clock')).toHaveText('00:05');
  await expect(page.locator('#shot')).toContainText('RUSH');
  await expect(page.locator('#shot-title')).toHaveText('SHADOWS COLLIDE');
  await expect(page.locator('.shot-card')).toHaveCSS('opacity', '1');
  await expect(page.locator('#impact-flash')).toBeAttached();
  await timeline.evaluate(el => {
    el.value = '12.9';
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
  const flashOpacity = await page.locator('#impact-flash').evaluate(el => Number(getComputedStyle(el).opacity));
  expect(flashOpacity, 'Chakra impact should trigger a visible flash').toBeGreaterThan(0);
  await timeline.evaluate(el => {
    el.value = '5.2';
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });

  await page.locator('#play').click();
  await page.waitForTimeout(750);
  await page.locator('#play').click();
  const pausedTime = await page.locator('#clock').textContent();
  await page.waitForTimeout(500);
  const stillPausedTime = await page.locator('#clock').textContent();
  expect(stillPausedTime).toBe(pausedTime);

  await page.locator('#restart').click();
  await expect(page.locator('#clock')).toHaveText('00:00');

  const downloadPromise = page.waitForEvent('download', { timeout: 20000 });
  await page.locator('#record').click();
  await page.waitForTimeout(1500);
  await page.locator('#record').click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/\.webm$/i);
  const downloadPath = await download.path();
  expect(downloadPath).toBeTruthy();
  expect(pageErrors, 'No uncaught browser JavaScript errors').toEqual([]);
});
