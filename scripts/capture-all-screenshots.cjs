/**
 * In-App Screenshot Generator using Playwright Headless Chromium
 * Captures real, pixel-perfect screenshots directly from the live application.
 */
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

async function capture() {
  const outDir = path.resolve(__dirname, '../docs/screenshots');
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  console.log('Launching headless browser...');
  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
  });

  // 1. Desktop 1080p context (1920x1080)
  const desktopContext = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1
  });
  const page = await desktopContext.newPage();

  console.log('Navigating to http://localhost:3000...');
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2500);

  // 1. Dashboard Tab
  console.log('Capturing docs/screenshots/dashboard.png...');
  await page.screenshot({
    path: path.join(outDir, 'dashboard.png'),
    fullPage: false
  });

  // 2. Primogem Ledger Tab
  console.log('Switching to Primogem Ledger...');
  await page.keyboard.press('3');
  await page.waitForTimeout(1500);
  console.log('Capturing docs/screenshots/primogem-tracker.png...');
  await page.screenshot({
    path: path.join(outDir, 'primogem-tracker.png'),
    fullPage: false
  });

  // Open Direct Edit / Diff Log Modal to capture the new Primo diff modal
  const editButton = page.locator('button:has-text("Direct Edit")').first();
  if (await editButton.count() > 0) {
    await editButton.click();
    await page.waitForTimeout(1000);
    console.log('Capturing docs/screenshots/primogem-diff-modal.png...');
    await page.screenshot({
      path: path.join(outDir, 'primogem-diff-modal.png'),
      fullPage: false
    });
    // Close modal
    await page.keyboard.press('Escape');
    await page.waitForTimeout(500);
  }

  // 3. 5★ Wish History Tab
  console.log('Switching to 5★ Wish History...');
  await page.keyboard.press('2');
  await page.waitForTimeout(1500);
  console.log('Capturing docs/screenshots/wish-history.png...');
  await page.screenshot({
    path: path.join(outDir, 'wish-history.png'),
    fullPage: false
  });

  // 4. Import & Sync Tab
  console.log('Switching to Import & Sync...');
  await page.keyboard.press('4');
  await page.waitForTimeout(1500);
  console.log('Capturing docs/screenshots/wish-import.png...');
  await page.screenshot({
    path: path.join(outDir, 'wish-import.png'),
    fullPage: false
  });

  await desktopContext.close();

  // 5. Mobile Phone Context (Pixel 7 / Galaxy S23 style 412x915)
  console.log('Capturing mobile view...');
  const mobileContext = await browser.newContext({
    viewport: { width: 412, height: 915 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true
  });
  const mobilePage = await mobileContext.newPage();
  await mobilePage.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  await mobilePage.waitForTimeout(2500);

  console.log('Capturing docs/screenshots/mobile-view.png...');
  await mobilePage.screenshot({
    path: path.join(outDir, 'mobile-view.png'),
    fullPage: false
  });

  await mobileContext.close();
  await browser.close();

  console.log('All authentic in-app screenshots captured successfully!');
}

capture().catch((err) => {
  console.error('Failed to capture screenshots:', err);
  process.exit(1);
});
