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

for (const path of ['/', '/albums', '/photos', '/series/the-road', '/series/six-desert-parks/dsc06684-l1cy2j', '/albums/birds-of-the-world', '/albums/night-time/dsc01879-zohkne', '/projects/us-national-parks', '/projects/us-national-parks/yosemite', '/book', '/about', '/admin', '/no-such-page']) {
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
  await expect(dialog).toHaveCSS('background-color', 'rgb(96, 67, 38)');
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

test('the wall follows the photo in the middle of the screen', async ({ page }) => {
  await page.goto('/series/the-road');
  const wall = page.locator('.set-page');
  const first = await wall.evaluate((el) => getComputedStyle(el).backgroundColor);
  await page.locator('[data-photo="dsc02450-qirwbq"]').evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await expect.poll(() => wall.evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe(first);
});

test('a photo opened from a series steps through the series and shares its own page', async ({ page }) => {
  await page.goto('/series/look-it-in-the-eye');
  await page.locator('[data-photo="zebra-mutwyz"]').click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'Mostly Stripes' })).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(dialog.getByRole('heading', { name: 'Not Impressed' })).toBeVisible();
  await expect(page).toHaveURL(/series\/look-it-in-the-eye\/dsc09774-ek1yje$/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://photofy.me/albums/wildlife/dsc09774-ek1yje');
});

test('"Keep looking" leads to another photo, and Back returns', async ({ page }) => {
  await page.goto('/albums/wildlife/zebra-mutwyz');
  const more = page.getByRole('region', { name: 'Keep looking' }).getByRole('link');
  await expect(more).toHaveCount(3);
  await more.first().click();
  await expect(page).not.toHaveURL(/zebra/);
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('heading', { name: 'Mostly Stripes' })).toBeVisible();
});

test('all photos can be filtered, and the choice survives opening one', async ({ page }) => {
  await page.goto('/photos');
  const tiles = page.locator('.tiles li');
  const all = await tiles.count();
  await page.getByRole('button', { name: 'Night' }).click();
  await expect(page).toHaveURL(/show=night/);
  const some = await tiles.count();
  expect(some).toBeLessThan(all);
  await expect(page.locator('.filters').getByRole('status')).toHaveText(`${some} photos`);
  await tiles.first().getByRole('link').click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.goBack();
  await expect(tiles).toHaveCount(some);
});

test('guessing a park says who was right and moves on', async ({ page }) => {
  await page.goto('/projects/us-national-parks');
  const game = page.getByRole('region', { name: 'Which park is this?' });
  await game.getByRole('button', { name: 'Biscayne' }).click();
  await expect(game.getByText("Not Biscayne. It's Olympic.")).toBeVisible();
  await expect(game.getByText('0 right out of 1')).toBeVisible();
  await game.getByRole('button', { name: 'Next photo' }).click();
  await expect(game.locator('ul button')).toHaveCount(4);
  await expect(game.getByRole('link', { name: 'See Olympic' })).toBeHidden();
});

test('pages fit a 320px screen and a window with a scrollbar', async ({ page }) => {
  for (const width of [320, 600, 1024]) {
    await page.setViewportSize({ width, height: 700 });
    for (const path of ['/', '/albums', '/photos', '/series/the-road', '/projects/us-national-parks', '/projects/us-national-parks/zion', '/albums/portraits/dsc00427-plfbiu', '/book', '/about']) {
      await page.goto(path);
      // Compare with the space left beside a scrollbar, which is what caught out 100vw widths.
      const wide = await page.evaluate(() => { document.documentElement.style.overflowY = 'scroll'; return document.documentElement.scrollWidth - document.documentElement.clientWidth; });
      expect(wide, `${path} at ${width}px`).toBeLessThanOrEqual(0);
    }
  }
});

test('old addresses still work and unknown ones are a real 404', async ({ page, request }) => {
  await page.goto('/albums/2');
  await expect(page).toHaveURL(/albums\/landscapes$/);
  await page.goto('/series');
  await expect(page).toHaveURL(/albums$/);
  await page.goto('/projects/us-national-parks/capital-reef');
  await expect(page.getByRole('heading', { level: 1, name: 'Capitol Reef National Park' })).toBeVisible();
  expect((await request.get('/no-such-page')).status()).toBe(404);
});

test('booking opens Calendly for the chosen package', async ({ page }) => {
  await page.route('https://assets.calendly.com/**', (r) => (r.request().url().endsWith('.js')
    ? r.fulfill({ contentType: 'text/javascript', body: 'window.Calendly={initPopupWidget:(o)=>{window.opened=o.url}}' })
    : r.fulfill({ contentType: 'text/css', body: '' })));
  await page.goto('/book');
  await page.getByRole('link', { name: 'Book a consultation for Family session' }).click();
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
