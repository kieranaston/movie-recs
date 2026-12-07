import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { userWatched } from '@/db/schema';
import { isValidTmdbId, movieSnapshot } from './watchlist';

// Single-profile app: one set of ratings, shared by the site and the TV.

/** 0.5–10 in half points. */
export function isValidRating(value: unknown): value is number {
  return typeof value === 'number' && value >= 0.5 && value <= 10 && Number.isInteger(value * 2);
}

export async function getRating(tmdbId: number): Promise<number | null> {
  const [row] = await db.select({ rating: userWatched.rating }).from(userWatched).where(eq(userWatched.tmdbId, tmdbId));
  return row?.rating ?? null;
}

/** Returns false for a bad rating or an id that isn't a real movie. */
export async function setRating(tmdbId: number, rating: number): Promise<boolean> {
  if (!isValidTmdbId(tmdbId) || !isValidRating(rating)) return false;

  const item = await movieSnapshot(tmdbId);
  if (!item) return false;

  await db
    .insert(userWatched)
    .values({ tmdbId, ...item, rating })
    .onConflictDoUpdate({ target: userWatched.tmdbId, set: { rating } });
  return true;
}

/** Idempotent. */
export async function clearRating(tmdbId: number): Promise<void> {
  if (!isValidTmdbId(tmdbId)) return;
  await db.delete(userWatched).where(eq(userWatched.tmdbId, tmdbId));
}
