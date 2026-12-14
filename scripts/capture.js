const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

function findBrowserExecutable() {
  if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) {
    return process.env.CHROME_PATH;
  }
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ];
  return candidates.find((p) => fs.existsSync(p)) || candidates[0];
}

const OUT_DIR = process.env.SCREENSHOT_DIR || path.join(__dirname, '..', 'test-screenshots');
fs.mkdirSync(OUT_DIR, { recursive: true });

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function runValidation() {
  const executablePath = findBrowserExecutable();
  const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
  console.log(`Launching browser (${executablePath})...`);

  const browser = await puppeteer.launch({
    executablePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
  });

  const page = await browser.newPage();
  const consoleErrors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => consoleErrors.push(err.message));

  const viewports = [
    { name: 'desktop_1920', width: 1920, height: 1080 },
    { name: 'desktop_1536', width: 1536, height: 1024 },
    { name: 'desktop_1440', width: 1440, height: 900 },
    { name: 'laptop_1280', width: 1280, height: 800 },
    { name: 'tablet_1024', width: 1024, height: 768 },
    { name: 'tablet_768', width: 768, height: 1024 },
    { name: 'mobile_430', width: 430, height: 932 },
    { name: 'mobile_390', width: 390, height: 844 },
    { name: 'mobile_360', width: 360, height: 780 },
  ];

  const overflowResults = [];
  for (const vp of viewports) {
    await page.setViewport({ width: vp.width, height: vp.height, deviceScaleFactor: 1 });
    await page.goto(baseUrl, { waitUntil: 'networkidle0', timeout: 30000 });
    await delay(500);
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    overflowResults.push({ ...vp, hasOverflow });
    await page.screenshot({ path: path.join(OUT_DIR, `${vp.name}.png`), fullPage: false });
  }

  // Mobile drawer screenshot
  await page.setViewport({ width: 390, height: 844 });
  await page.goto(baseUrl, { waitUntil: 'networkidle0', timeout: 30000 });
  const menuBtn = await page.$('button[aria-label="Toggle menu"]');
  if (menuBtn) {
    await menuBtn.click();
    await delay(400);
    await page.screenshot({ path: path.join(OUT_DIR, 'mobile_drawer.png'), fullPage: false });
    await page.keyboard.press('Escape');
    await delay(300);
  }

  // Desktop interactive checks
  await page.setViewport({ width: 1536, height: 1024 });
  await page.goto(baseUrl, { waitUntil: 'networkidle0', timeout: 30000 });
  await delay(500);

  // Dropdown screenshot
  const toolsBtn = await page.evaluateHandle(() =>
    Array.from(document.querySelectorAll('button')).find((b) => b.textContent.includes('Book Tickets'))
  );
  if (toolsBtn && toolsBtn.asElement()) {
    await toolsBtn.asElement().click();
    await delay(400);
    await page.screenshot({ path: path.join(OUT_DIR, 'desktop_dropdown.png'), fullPage: false });
    await page.keyboard.press('Escape');
    await delay(300);
  }

  // Mode switching & Search Modal
  for (const mode of ['Train', 'Flight', 'Bus']) {
    const tabBtn = await page.evaluateHandle((m) =>
      Array.from(document.querySelectorAll('button')).find((b) => b.textContent.trim() === m),
      mode
    );
    if (tabBtn && tabBtn.asElement()) {
      await tabBtn.asElement().click();
      await delay(350);
      await page.screenshot({ path: path.join(OUT_DIR, `search_${mode.toLowerCase()}.png`), fullPage: false });
    }
  }

  const submitBtn = await page.$('button[type="submit"]');
  if (submitBtn) {
    await submitBtn.click();
    await delay(800);
    await page.screenshot({ path: path.join(OUT_DIR, 'search_results_modal.png'), fullPage: false });
  }

  // Regression route checks
  const routes = ['/', '/about', '/ai-planner', '/bookings', '/contact', '/hotels', '/login', '/offers', '/packages', '/track-journey'];
  const routeResults = [];
  for (const r of routes) {
    const res = await page.goto(`${baseUrl}${r}`, { waitUntil: 'networkidle0', timeout: 30000 });
    const brokenImages = await page.evaluate(() =>
      Array.from(document.querySelectorAll('img')).filter((img) => !img.complete || img.naturalWidth === 0).length
    );
    routeResults.push({ route: r, status: res?.status(), brokenImages });
  }

  // Hotels BookingModal screenshot
  await page.goto(`${baseUrl}/hotels`, { waitUntil: 'networkidle0', timeout: 30000 });
  const bookHotelBtn = await page.evaluateHandle(() =>
    Array.from(document.querySelectorAll('button')).find((b) => b.textContent.includes('Book Now'))
  );
  if (bookHotelBtn && bookHotelBtn.asElement()) {
    await bookHotelBtn.asElement().click();
    await delay(400);
    await page.screenshot({ path: path.join(OUT_DIR, 'booking_modal.png'), fullPage: false });
  }

  await browser.close();

  console.log('VIEWPORT_RESULTS:', JSON.stringify(overflowResults));
  console.log('ROUTE_RESULTS:', JSON.stringify(routeResults));
  console.log('CONSOLE_ERRORS:', JSON.stringify(consoleErrors));
}

runValidation().catch((err) => {
  console.error('Validation error:', err);
  process.exit(1);
});
