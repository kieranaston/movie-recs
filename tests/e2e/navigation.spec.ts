import { devices, expect, test, type Page } from '@playwright/test';
import { GENRE_PAGES } from '../../src/lib/taxonomy';

// iPhone screen, touch and user agent, on the Chromium engine the suite already uses.
const { viewport, userAgent, deviceScaleFactor, isMobile, hasTouch } = devices['iPhone 14'];
const iPhone = { viewport, userAgent, deviceScaleFactor, isMobile, hasTouch };

const tabs = (page: Page) => page.getByRole('navigation', { name: 'Pages' });
const fitsWidth = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

for (const [size, use] of [['desktop', { viewport: { width: 1280, height: 800 } }], ['phone', iPhone]] as const) {
  test.describe(`tabs on ${size}`, () => {
    test.use(use);

    test('are the TV app tabs, all on screen, with the current one marked', async ({ page }) => {
      await page.goto('/');
      await expect(tabs(page).getByRole('link')).toHaveText(['Home', 'Genres', 'Search', 'Watchlist', 'About']);
      for (const link of await tabs(page).getByRole('link').all()) await expect(link).toBeInViewport({ ratio: 1 });
      await expect(tabs(page).getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
    });

    test('lead through the genre tiles to a genre page', async ({ page }) => {
      await page.goto('/');
      await tabs(page).getByRole('link', { name: 'Genres' }).click();
      for (const g of GENRE_PAGES) await expect(page.locator('main').getByRole('link', { name: g.name, exact: true })).toBeVisible();
      await page.locator('main').getByRole('link', { name: 'Comedy', exact: true }).click();
      await expect(page).toHaveURL('/genre/comedy');
      await expect(page.getByRole('heading', { name: 'Comedy' })).toBeVisible();
      await expect(tabs(page).getByRole('link', { name: 'Genres' })).toHaveAttribute('aria-current', 'page');
    });

    test('no page scrolls sideways', async ({ page }) => {
      for (const path of ['/', '/genres', '/genre/animation', '/search', '/watchlist', '/about', '/movie/155']) {
        await page.goto(path);
        expect(await fitsWidth(page), path).toBe(true);
      }
    });
  });
}

test('filters are chips on the genre page', async ({ page }) => {
  await page.goto('/genre/animation');
  const filters = page.getByRole('navigation', { name: 'Animation filters' });
  await expect(filters.getByRole('link', { name: 'All' })).toHaveAttribute('aria-current', 'page');
  await filters.getByRole('link', { name: 'Ghibli' }).click();
  await expect(page).toHaveURL('/genre/animation?filter=Ghibli');
});

test.describe('search on a phone', () => {
  test.use(iPhone);

  test('shows results while typing and loads more on scroll', async ({ page }) => {
    // Search goes to TMDB, so answer it here with two pages.
    await page.route('**/api/v1/search**', (route) => {
      const n = Number(new URL(route.request().url()).searchParams.get('page'));
      const movies = Array.from({ length: 20 }, (_, i) => ({ tmdbId: n * 100 + i, title: `Result ${n}-${i}`, year: 2000, posterPath: null, voteAverage: 7 }));
      return route.fulfill({ json: { movies, page: n, totalPages: 2 } });
    });
    await page.goto('/search');
    await page.getByRole('searchbox').fill('arrival');
    await expect(page.getByText('Result 1-0')).toBeVisible();
    await expect(page).toHaveURL('/search?q=arrival');
    await page.getByText('Result 1-19').scrollIntoViewIfNeeded();
    await expect(page.getByText('Result 2-19')).toBeAttached();
  });
});
