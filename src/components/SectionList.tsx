import { getBrowsePage } from '@/lib/browse';
import { SectionRow } from './SectionRow';
import { POSTER_GRID } from './poster-row';
import { CatalogMovieCard } from './CatalogMovieCard';
import type { GenreFilter } from '@/lib/taxonomy';

export async function SectionList({ genreId, filter }: { genreId?: number; filter?: GenreFilter }) {
  const result = await getBrowsePage({ genreId, filter });

  if (result.mode === 'list') {
    return (
      <div className={POSTER_GRID}>
        {result.movies.map((m) => (
          <CatalogMovieCard key={m.id} movie={m} />
        ))}
      </div>
    );
  }

  return (
    <>
      {result.sections.map((s) =>
        s.movies.length ? (
          <SectionRow
            key={s.id}
            id={s.id}
            label={s.label}
            genreId={genreId}
            initialMovies={s.movies}
            total={s.total}
          />
        ) : null
      )}
    </>
  );
}
