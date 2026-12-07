'use client';

import Image from 'next/image';
import Link from 'next/link';
import { getPosterUrl } from '@/lib/tmdb';

/** Search and watchlist titles can come without a rating. */
export type PosterMovie = { tmdbId: number; title: string; year: number | null; posterPath: string | null; voteAverage: number | null };

/**
 * Poster card. Hover (mouse) or keyboard focus lifts it: a slight zoom, plus a shadow and outline that
 * fade in. Only scale and opacity animate (the browser promotes them
 * to GPU layers just for the animation — no permanent will-change layers per card), so it stays smooth.
 * `hover:` only applies on devices that can hover. Clicking opens the movie straight away (no press
 * animation). Respects "reduce motion". Saving happens on the movie page, so the card has no button.
 */
export function CatalogMovieCard({ movie }: { movie: PosterMovie }) {
  const year = movie.year ?? '—';
  return (
    <div
      className={[
        // Tailwind v4's scale-* sets the CSS `scale` property (not `transform`), so that's what we transition.
        'group relative transition-[scale] duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)]',
        'hover:z-10 hover:scale-[1.06] has-[:focus-visible]:z-10 has-[:focus-visible]:scale-[1.06]',
        'motion-reduce:transition-none motion-reduce:hover:scale-100 motion-reduce:has-[:focus-visible]:scale-100',
      ].join(' ')}
    >
      <Link href={`/movie/${movie.tmdbId}`} scroll={false} className="block outline-none" aria-label={`${movie.title} (${year})`}>
        <div
          className={[
            'relative aspect-[2/3] rounded-lg bg-accent',
            // Shadow + outline live on a separate layer whose opacity fades (cheaper than animating shadows).
            'after:pointer-events-none after:absolute after:inset-0 after:rounded-lg after:opacity-0',
            'after:shadow-[0_18px_40px_-10px_rgba(0,0,0,0.85)] after:ring-2 after:ring-white/80',
            'after:transition-opacity after:duration-200 group-hover:after:opacity-100 group-has-[:focus-visible]:after:opacity-100',
          ].join(' ')}
        >
          <div className="absolute inset-0 overflow-hidden rounded-lg">
            <Image
              src={getPosterUrl(movie.posterPath, 'w342')}
              alt={`${movie.title} poster`}
              fill
              sizes="(min-width: 1280px) 180px, (min-width: 768px) 20vw, 33vw"
              className="object-cover"
              loading="lazy"
            />
          </div>
        </div>
        <div className="mt-2">
          <h3 className="truncate text-sm font-medium text-foreground group-hover:text-white">{movie.title}</h3>
          <p className="text-xs text-muted-foreground">
            {year}
            {movie.voteAverage ? <> · <span className="text-foreground">{movie.voteAverage.toFixed(1)}</span></> : null}
          </p>
        </div>
      </Link>
    </div>
  );
}
