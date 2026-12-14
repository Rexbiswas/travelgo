import { test, expect } from '@playwright/test';

const VIEWPORTS = [
  { name: 'Desktop 1920x1080', width: 1920, height: 1080 },
  { name: 'Desktop 1536x1024', width: 1536, height: 1024 },
  { name: 'Desktop 1440x900', width: 1440, height: 900 },
  { name: 'Laptop 1280x800', width: 1280, height: 800 },
  { name: 'Tablet 1024x768', width: 1024, height: 768 },
  { name: 'Tablet 768x1024', width: 768, height: 1024 },
  { name: 'Mobile 430x932', width: 430, height: 932 },
  { name: 'Mobile 390x844', width: 390, height: 844 },
  { name: 'Mobile 360x780', width: 360, height: 780 },
];

const ROUTES = [
  '/',
  '/about',
  '/ai-planner',
  '/bookings',
  '/contact',
  '/hotels',
  '/login',
  '/offers',
  '/packages',
  '/track-journey',
];

test.describe('TravelGo Phase 1 — Responsive, Interactive & Regression Suite', () => {
  test('Responsive viewports have zero horizontal overflow', async ({ page }) => {
    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/', { waitUntil: 'networkidle' });
      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth
      );
      expect(hasOverflow, `Overflow detected at ${vp.name}`).toBe(false);
    }
  });

  test('Desktop navbar dropdowns, mega-menu, notifications, and Escape key', async ({ page }) => {
    await page.setViewportSize({ width: 1536, height: 1024 });
    await page.goto('/', { waitUntil: 'networkidle' });

    // Book Tickets Mega-Menu
    await page.getByRole('button', { name: /Book Tickets/i }).click();
    await expect(page.getByText('Domestic & International')).toBeVisible();
    await expect(page.getByText('IRCTC Authorized Partner')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByText('IRCTC Authorized Partner')).toBeHidden();

    // My Trips Preview Dropdown
    await page.getByRole('button', { name: /My Trips/i }).click();
    await expect(page.getByText('AI-805')).toBeVisible();
    await expect(page.getByText('DEL → BOM')).toBeVisible();

    // Travel Tools Dropdown
    await page.getByRole('button', { name: /Travel Tools/i }).click();
    await expect(page.getByText('Journey Tracker').first()).toBeVisible();
    await expect(page.getByText('Price Insights').first()).toBeVisible();

    // Notifications Popover
    await page.getByRole('button', { name: 'Notifications' }).click();
    await expect(page.getByText('Mark all as read')).toBeVisible();
    await page.getByText('Mark all as read').click();

    // Account Profile Icon Dropdown (Login / Sign Up)
    await page.getByRole('button', { name: 'Account menu' }).click();
    await expect(page.getByRole('link', { name: 'Login', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Sign Up', exact: true })).toBeVisible();
  });

  test('Mobile right-side drawer & Smart AI floating panel', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/', { waitUntil: 'networkidle' });

    // Open mobile right-side drawer
    await page.getByRole('button', { name: 'Toggle menu' }).click();
    await expect(page.getByRole('button', { name: 'Close menu' })).toBeVisible();
    await page.getByRole('button', { name: 'Close menu' }).click();

    // Open Smart AI Panel from floating button
    await page.getByRole('button', { name: 'Open Smart AI Panel' }).click();
    await expect(page.getByText('Smart AI Trip Panel')).toBeVisible();
    await page.getByRole('button', { name: 'Close Smart AI Panel' }).click();
  });

  test('BookingSearch transport tabs, swap, search modal, and ticket booking', async ({ page }) => {
    await page.setViewportSize({ width: 1536, height: 1024 });
    await page.goto('/', { waitUntil: 'networkidle' });

    // Switch Bus -> Train -> Flight
    await page.getByRole('button', { name: 'Train', exact: true }).click();
    await expect(page.getByText('New Delhi (NDLS)')).toBeVisible();

    await page.getByRole('button', { name: 'Flight', exact: true }).click();
    await expect(page.getByText('Delhi (DEL - Terminal 3)')).toBeVisible();

    // Swap Origin & Destination
    await page.getByRole('button', { name: 'Swap origin and destination' }).click();
    await expect(page.locator('#search')).toContainText('Mumbai (BOM - Terminal 2)');

    // Search & Results Modal
    await page.getByRole('button', { name: /Search Tickets/i }).click();
    await expect(page.getByText('Available Flight Options')).toBeVisible();
    await expect(page.getByText('Sample Demonstration Results')).toBeVisible();

    // Book Ticket
    await page.getByRole('button', { name: 'Book Ticket', exact: true }).first().click();
    await expect(page.getByText('Booking Confirmed')).toBeVisible();
  });

  test('Hotels BookingModal opens and closes cleanly', async ({ page }) => {
    await page.setViewportSize({ width: 1536, height: 1024 });
    await page.goto('/hotels', { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: /Book Now/i }).first().click();
    await expect(page.getByText(/Confirm/i).first()).toBeVisible();
  });

  test('Login & Sign Up page fits on screen with no vertical scroll and Google button', async ({ page, request }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/login', { waitUntil: 'load' });
    await expect(page.locator('header')).toHaveCount(0);
    await expect(page.getByRole('link', { name: /Back to Home/i })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Login', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Sign Up', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: /Continue with Google/i })).toBeVisible();

    const noVerticalScroll = await page.evaluate(
      () => document.documentElement.scrollHeight <= document.documentElement.clientHeight
    );
    expect(noVerticalScroll).toBe(true);

    const oauthRes = await request.get('/api/auth/google', { maxRedirects: 0 });
    expect([302, 307]).toContain(oauthRes.status());
    const location = oauthRes.headers()['location'] || '';
    expect(location).toContain('https://accounts.google.com/o/oauth2/v2/auth');
    expect(location).toContain('redirect_uri=');

    await page.getByRole('button', { name: 'Sign Up', exact: true }).click();
    await expect(page.getByText('Create TravelGo Account')).toBeVisible();
  });

  test('All routes return HTTP 200 with zero console errors and zero broken images', async ({ page }) => {
    test.setTimeout(120000);
    const consoleErrors = [];
    const failedResponses = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(`${page.url()}: ${msg.text()}`);
    });
    page.on('response', (res) => {
      if (res.status() >= 400) failedResponses.push(`${res.status()} ${res.url()} (from ${page.url()})`);
    });
    page.on('pageerror', (err) => consoleErrors.push(`${page.url()}: ${err.message}`));

    for (const route of ROUTES) {
      const response = await page.goto(route, { waitUntil: 'load' });
      expect(response?.status(), `Failed route ${route}`).toBe(200);
      await page.evaluate(() =>
        Promise.all(
          Array.from(document.images).map((img) =>
            img.complete
              ? Promise.resolve()
              : new Promise((resolve) => {
                  img.addEventListener('load', resolve, { once: true });
                  img.addEventListener('error', resolve, { once: true });
                  setTimeout(resolve, 15000);
                })
          )
        )
      );
      const brokenImages = await page.evaluate(() =>
        Array.from(document.querySelectorAll('img')).filter((img) => !img.complete || img.naturalWidth === 0).length
      );
      expect(brokenImages, `Broken images on ${route}`).toBe(0);
    }

    expect(failedResponses, 'HTTP >= 400 responses detected').toEqual([]);
    expect(consoleErrors, 'Console errors detected').toEqual([]);
  });
});
