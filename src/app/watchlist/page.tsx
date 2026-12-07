import { getWatchlist } from '@/lib/watchlist';
import { yearOf } from '@/lib/scoring';
import { CatalogMovieCard } from '@/components/CatalogMovieCard';
import { EmptyState } from '@/components/EmptyState';
import { POSTER_GRID } from '@/components/poster-row';

export const dynamic = 'force-dynamic';

export default async function WatchlistPage() {
  const items = await getWatchlist();

  return (
    <div className="mx-auto max-w-7xl px-4 pb-12 pt-4 sm:px-6 lg:px-8">
      <h1 className="sr-only">Watchlist</h1>
      {items.length === 0 ? (
        <EmptyState title="Your watchlist is empty" subtitle="Open any movie and choose Add to Watchlist." />
      ) : (
        <div className={POSTER_GRID}>
          {items.map((m) => (
            <CatalogMovieCard key={m.id} movie={{ ...m, year: yearOf(m.releaseDate) }} />
          ))}
        </div>
      )}
    </div>
  );
}
