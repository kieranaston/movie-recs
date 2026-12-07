/**
 * Rows always show a whole number of posters: N per screen width (3 phone → 7 wide), each sized to
 * fill the row exactly, with scroll-snap so swiping/scrolling never stops mid-poster.
 */
export const POSTER_ROW =
  'grid grid-flow-col gap-3 overflow-x-auto snap-x snap-mandatory ' +
  '[--cols:3] sm:[--cols:4] md:[--cols:5] lg:[--cols:6] xl:[--cols:7] ' +
  'auto-cols-[calc((100%_-_(var(--cols)_-_1)*0.75rem)/var(--cols))]';

/** The grid used for filtered genres, search and the watchlist. */
export const POSTER_GRID = 'grid grid-cols-3 gap-x-3 gap-y-6 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7';

export function GridSkeleton({ count = 14 }: { count?: number }) {
  return (
    <div className={POSTER_GRID} aria-busy="true">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="aspect-[2/3] animate-pulse rounded-lg bg-accent" />
      ))}
    </div>
  );
}

export const ROW_GAP_PX = 12; // matches gap-3

/** Loading placeholder shaped exactly like the rows. */
export function RowsSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-8">
      {Array.from({ length: rows }).map((_, s) => (
        <div key={s}>
          <div className="mb-3 h-6 w-40 animate-pulse rounded bg-accent" />
          <div className={`${POSTER_ROW} overflow-hidden`}>
            {Array.from({ length: 7 }).map((_, i) => (
              <div key={i} className="aspect-[2/3] animate-pulse rounded-lg bg-accent" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
