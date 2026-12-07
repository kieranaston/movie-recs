import { createHmac } from 'node:crypto';
import { expect, test } from '@playwright/test';

/** Sign in as the owner by setting the login cookie directly (the login form is covered in its own test). */
const ownerToken = createHmac('sha256', 'e2e-password').update('movie-recs-owner').digest('hex');
const signIn = (context: import('@playwright/test').BrowserContext) =>
  context.addCookies([{ name: 'owner', value: ownerToken, url: 'http://localhost:3100' }]);


test.describe('catalog', () => {
  test('browses movies', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Discover Movies' })).toBeAttached(); // for screen readers only
    await expect(page.getByText('The Dark Knight').first()).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Pages' }).getByRole('link', { name: 'Watchlist' })).toBeVisible();
  });

  test('sends security headers', async ({ request }) => {
    const res = await request.get('/');
    const h = res.headers();
    expect(h['x-frame-options']).toBe('DENY');
    expect(h['x-content-type-options']).toBe('nosniff');
    expect(h['content-security-policy']).toContain("frame-ancestors 'none'");
    expect(h['referrer-policy']).toBe('strict-origin-when-cross-origin');
    expect(h['x-powered-by']).toBeUndefined();
  });

  test('serves the JSON API without a credential', async ({ request }) => {
    for (const p of ['/api/v1/genres', '/api/v1/browse', '/api/v1/watchlist']) {
      expect((await request.get(p)).status(), p).toBe(200);
    }
  });
});

test.describe('movie page', () => {
  test('shows the same details as the TV app', async ({ page }) => {
    await page.goto('/movie/155');
    const movie = page.locator('main article');
    await expect(movie).toContainText('2h 32m  ·  2008  ·  8.5');
    await expect(movie.locator('p', { hasText: 'Directed by' })).toContainText('Christopher Nolan');
    await expect(movie.locator('p', { hasText: 'Starring' })).toContainText('Christian Bale, Heath Ledger');
    await expect(movie.getByRole('link')).toHaveCount(0); // no outside links
  });

  test('shows the whole description', async ({ page }) => {
    await page.goto('/movie/155');
    const overview = page.getByText('A film used by the end-to-end tests.');
    await expect(overview).toBeVisible();
    expect(await overview.evaluate((el) => el.scrollHeight <= el.clientHeight + 1)).toBe(true);
    await expect(page.getByRole('button', { name: 'Read more' })).toHaveCount(0);
  });

  test('adds to and removes from the watchlist', async ({ page, request, context }) => {
    await signIn(context);
    const ids = async () => {
      const res = await request.get('/api/v1/watchlist');
      expect(res.status(), await res.text()).toBe(200);
      return ((await res.json()) as { movies: { tmdbId: number }[] }).movies.map((m) => m.tmdbId);
    };

    await page.goto('/movie/27205');
    const add = page.getByRole('button', { name: 'Add to watchlist' });
    await expect(add).toHaveText('Add to Watchlist');
    // Wait for each save to finish before checking (the test database serves one query at a time).
    const saved = () => page.waitForResponse((r) => r.request().method() === 'POST' && r.ok());
    let done = saved();
    await add.click();
    const remove = page.getByRole('button', { name: 'Remove from watchlist' });
    await expect(remove).toHaveText('In Watchlist');
    await done;
    expect(await ids()).toContain(27205);

    await page.goto('/watchlist');
    await expect(page.getByText('Inception')).toBeVisible();

    await page.goto('/movie/27205');
    done = saved();
    await page.getByRole('button', { name: 'Remove from watchlist' }).click();
    await expect(page.getByRole('button', { name: 'Add to watchlist' })).toHaveText('Add to Watchlist');
    await done;
    expect(await ids()).not.toContain(27205);
  });

});

test.describe('about and owner sign-in', () => {
  test('rejects a wrong password, then signs in and out', async ({ page }) => {
    await page.goto('/about');
    await page.getByLabel('Password').fill('nope');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.getByText('Wrong password.')).toBeVisible();

    await page.getByLabel('Password').fill('e2e-password');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await page.waitForURL((url) => url.pathname === '/'); // the login redirects home once the cookie is set
    await page.goto('/about');
    await expect(page.getByRole('heading', { name: /^Signed in/ })).toBeVisible();

    await page.getByRole('button', { name: 'Sign out' }).click();
    await page.waitForURL((url) => url.pathname === '/');
    await page.goto('/about');
    await expect(page.getByRole('heading', { name: 'Owner sign-in' })).toBeVisible();
  });

  test('credits TMDB and IMDb, and the old sign-in address leads here', async ({ page }) => {
    await page.goto('/login?locked=1');
    await expect(page).toHaveURL('/about?locked=1');
    await expect(page.getByText('This product uses the TMDB API but is not endorsed or certified by TMDB.')).toBeVisible();
    await expect(page.getByRole('img', { name: 'The Movie Database (TMDB)' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'imdb.com' })).toBeVisible();
  });

  test('the API refuses writes without a token', async ({ request }) => {
    expect((await request.put('/api/v1/watchlist/27205')).status()).toBe(401);
  });
});
