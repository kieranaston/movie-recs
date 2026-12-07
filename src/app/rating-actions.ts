'use server';

import { revalidatePath } from 'next/cache';
import * as R from '@/lib/ratings';
import { requireOwner } from '@/lib/owner';

/** null removes the rating. */
export async function saveRating(tmdbId: number, rating: number | null) {
  await requireOwner();
  if (rating === null) await R.clearRating(tmdbId);
  else if (!(await R.setRating(tmdbId, rating))) throw new Error('Rating not saved');
  revalidatePath(`/movie/${tmdbId}`);
}
