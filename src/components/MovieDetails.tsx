import { notFound } from 'next/navigation';
import Image from 'next/image';
import { getMovieDetail, getBackdropUrl, extractYear, type TMDBMovieDetail } from '@/lib/tmdb';
import { WatchlistButton } from '@/components/WatchlistButton';
import { getWatchlistIds } from '@/lib/watchlist';
import { RatingWheel } from '@/components/RatingWheel';
import { getRating } from '@/lib/ratings';

/**
 * A movie's details. Rendered as the full /movie/[id] page and inside the popup that opens over
 * lists (app/@modal/(.)movie/[id]), so both look the same.
 * Shows what the TV app's movie screen shows.
 */
export async function MovieDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const movieId = parseInt(id, 10);

  if (isNaN(movieId)) {
    notFound();
  }

  let movie: TMDBMovieDetail;
  try {
    movie = await getMovieDetail(movieId);
  } catch {
    return (
      <article className="px-4 py-20">
        <div className="text-center py-12 text-muted-foreground">
          <p>Unable to load movie details.</p>
          <p className="text-sm mt-1">Please try again later.</p>
        </div>
      </article>
    );
  }

  const [watchlistIds, rating] = await Promise.all([getWatchlistIds(), getRating(movieId)]);
  const inWatchlist = watchlistIds.includes(movieId);

  const runtime = movie.runtime ? formatRuntime(movie.runtime) : null;
  const facts = [runtime, extractYear(movie.release_date), movie.vote_average ? movie.vote_average.toFixed(1) : null].filter(Boolean);
  const genres = movie.genres?.map((g) => g.name) ?? [];
  const cast = [...(movie.credits?.cast ?? [])].sort((a, b) => a.order - b.order).slice(0, 6).map((c) => c.name);
  const directors = (movie.credits?.crew ?? []).filter((c) => c.job === 'Director').map((c) => c.name);

  return (
    <article className="relative isolate md:min-h-dvh">
      {/* Phones: the backdrop is a banner above the text. Wider screens: it fills the screen behind it. */}
      <div className="relative aspect-video w-full md:absolute md:inset-0 md:-z-10 md:aspect-auto" aria-hidden="true">
        {movie.backdrop_path && (
          <Image src={getBackdropUrl(movie.backdrop_path, 'w1280')} alt="" fill priority sizes="100vw" className="object-cover" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent to-60%" />
        <div className="absolute inset-0 hidden bg-[linear-gradient(to_right,var(--background),rgb(10_10_10/0.85)_65%,transparent)] md:block" />
      </div>

      <div className="px-4 pb-10 pt-2 md:w-2/3 md:max-w-3xl md:px-12 md:pb-12 md:pt-20">
        <h1 className="text-3xl font-bold tracking-tight text-white md:text-5xl">{movie.title}</h1>
        <p className="mt-3 text-sm text-muted-foreground">{facts.join('  ·  ')}</p>
        {genres.length > 0 && <p className="mt-1 text-sm text-muted-foreground">{genres.join(' · ')}</p>}
        {movie.tagline && <p className="mt-4 font-medium italic text-muted-foreground">{movie.tagline}</p>}
        <p className="mt-3 whitespace-pre-line leading-relaxed md:text-lg">{movie.overview || 'No overview available.'}</p>
        <Credit label="Directed by" names={directors} />
        <Credit label="Starring" names={cast} />
        <div className="mt-6 flex flex-col items-stretch gap-3 sm:flex-row sm:items-start">
          <WatchlistButton
            tmdbId={movie.id}
            inWatchlist={inWatchlist}
            showLabel
            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-muted-foreground/60 px-5 py-3 text-sm font-medium text-white transition-colors hover:border-white hover:bg-white hover:text-black sm:w-auto sm:py-2.5"
          />
          <RatingWheel
            key={movie.id}
            tmdbId={movie.id}
            rating={rating}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-muted-foreground/60 px-5 py-3 text-sm font-medium text-white transition-colors hover:border-white hover:bg-white hover:text-black sm:py-2.5"
          />
        </div>
      </div>
    </article>
  );
}

function Credit({ label, names }: { label: string; names: string[] }) {
  if (names.length === 0) return null;
  return (
    <p className="mt-3 text-sm">
      <span className="mr-1 text-muted-foreground">{label}</span> {names.join(', ')}
    </p>
  );
}

/** 116 → "1h 56m", 45 → "45m". */
const formatRuntime = (minutes: number) => (minutes >= 60 ? `${Math.floor(minutes / 60)}h ${minutes % 60}m` : `${minutes}m`);

/** Placeholder with the same shape as the details, shown while they load. Static: no pulsing. */
export function MovieDetailSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading movie">
      <div className="aspect-video w-full md:hidden" />
      <div className="max-w-2xl space-y-4 px-4 pt-2 md:px-12 md:pt-20">
        <div className="h-10 w-2/3 rounded bg-accent" />
        <div className="h-4 w-1/3 rounded bg-accent" />
        <div className="h-4 w-full rounded bg-accent" />
        <div className="h-4 w-full rounded bg-accent" />
        <div className="h-4 w-3/4 rounded bg-accent" />
      </div>
    </div>
  );
}
