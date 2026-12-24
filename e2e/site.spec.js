import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const IMAGE = '<svg xmlns="http://www.w3.org/2000/svg" width="1500" height="1000"><rect width="1500" height="1000" fill="#777"/></svg>';
let problems;

test.beforeEach(async ({ page }) => {
  problems = [];
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) problems.push(m.text()); });
  await page.route('https://res.cloudinary.com/**', (r) => r.fulfill({ contentType: 'image/svg+xml', body: IMAGE }));
});
test.afterEach(() => expect(problems).toEqual([]));

for (const path of ['/', '/albums', '/albums/birds-of-the-world', '/albums/night-time/dsc01879-zohkne', '/projects/us-national-parks', '/projects/us-national-parks/yosemite', '/book', '/about', '/admin', '/no-such-page']) {
  test(`${path} is accessible and fits the screen`, async ({ page }) => {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`)).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
}

test('a photo opens, steps with the keyboard and closes back to its place', async ({ page }) => {
  await page.goto('/albums/wildlife');
  await page.locator('[data-photo="zebra-mutwyz"]').click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'Mostly Stripes' })).toBeVisible();
  await expect(page).toHaveURL(/wildlife\/zebra-mutwyz$/);
  await page.keyboard.press('ArrowRight');
  await expect(dialog.getByRole('heading', { name: 'Dock Dispute' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL(/albums\/wildlife$/);
  await expect(page.locator('[data-photo="dsc06175-fzpgbi"]')).toBeFocused();
});

test('the back button closes a photo', async ({ page }) => {
  await page.goto('/albums/wildlife');
  await page.locator('[data-photo="zebra-mutwyz"]').click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('dialog')).toBeHidden();
});

test('a shared photo link closes to its collection', async ({ page }) => {
  await page.goto('/albums/wildlife/zebra-mutwyz');
  await page.getByRole('link', { name: 'Back to Wildlife' }).click();
  await expect(page).toHaveURL(/albums\/wildlife$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Wildlife' })).toBeVisible();
});

test('asking about a photo carries it to the form', async ({ page }) => {
  await page.goto('/albums/wildlife/zebra-mutwyz');
  await page.getByRole('link', { name: 'Ask about this photo' }).click();
  await expect(page.getByText("You're asking about Mostly Stripes.")).toBeVisible();
});

test('the next photo repaints the homepage wall', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Pier Nap')).toBeVisible();
  await page.getByRole('button', { name: 'Next photo' }).click();
  await expect(page.locator('.hero').getByText('Dusk, With Teeth')).toBeVisible();
  await expect(page.locator('.hero')).toHaveCSS('background-color', 'rgb(180, 194, 218)');
});

test('old addresses still work and unknown ones are a real 404', async ({ page, request }) => {
  await page.goto('/albums/2');
  await expect(page).toHaveURL(/albums\/landscapes$/);
  await page.goto('/projects/us-national-parks/capital-reef');
  await expect(page.getByRole('heading', { level: 1, name: 'Capitol Reef National Park' })).toBeVisible();
  expect((await request.get('/no-such-page')).status()).toBe(404);
});

test('booking opens Calendly for the chosen package', async ({ page }) => {
  await page.route('https://assets.calendly.com/**', (r) => (r.request().url().endsWith('.js')
    ? r.fulfill({ contentType: 'text/javascript', body: 'window.Calendly={initPopupWidget:(o)=>{window.opened=o.url}}' })
    : r.fulfill({ contentType: 'text/css', body: '' })));
  await page.goto('/book');
  await page.getByRole('link', { name: 'Pick a time for Family session' }).click();
  await expect.poll(() => page.evaluate(() => window.opened)).toBe('https://calendly.com/bdesai2/30min?a1=Family%20session');
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('photos, prices and shared photo pages are already in the HTML', async ({ page }) => {
    await page.goto('/albums/wildlife');
    await expect(page.locator('[data-photo]')).toHaveCount(6);
    await page.locator('[data-photo="zebra-mutwyz"]').click();
    await expect(page.getByRole('heading', { name: 'Mostly Stripes' })).toBeVisible();
    await page.goto('/book');
    await expect(page.getByText('from $350')).toBeVisible();
  });
});
