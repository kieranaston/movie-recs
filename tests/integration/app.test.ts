import { beforeEach, describe, expect, it } from 'vitest';
import { db } from '@/db';
import { userWatchlist } from '@/db/schema';
import { allowRequest } from '@/lib/rate-limit';
import { addToWatchlist, removeFromWatchlist } from '@/app/watchlist/actions';
import { resetDb, type TestDb } from '../helpers/test-db';
import { seedCatalog } from '../helpers/fixtures';

beforeEach(async () => {
  await resetDb(db as unknown as TestDb);
});

describe('allowRequest', () => {
  it('allows up to the limit per window, then resets', async () => {
    const t = 1_000_000_000_000;
    for (let i = 0; i < 3; i++) expect(await allowRequest('k', 3, 60_000, t)).toBe(true);
    expect(await allowRequest('k', 3, 60_000, t + 1_000)).toBe(false);
    expect(await allowRequest('k', 3, 60_000, t + 60_000)).toBe(true); // next window
  });

  it('keeps keys independent', async () => {
    expect(await allowRequest('a', 1, 60_000, 0)).toBe(true);
    expect(await allowRequest('a', 1, 60_000, 0)).toBe(false);
    expect(await allowRequest('b', 1, 60_000, 0)).toBe(true);
  });
});

describe('watchlist server actions', () => {
  it('saves and removes a title', async () => {
    await seedCatalog(db as unknown as TestDb);
    await addToWatchlist(155);
    const rows = await db.select().from(userWatchlist);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ tmdbId: 155, title: 'The Dark Knight' });

    await removeFromWatchlist(155);
    expect(await db.select().from(userWatchlist)).toHaveLength(0);
  });
});
