import type { Metadata } from 'next';
import Link from 'next/link';
import { GENRE_PAGES } from '@/lib/taxonomy';

export const metadata: Metadata = { title: 'Genres · Movie Recs' };

export default function GenresPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-12 pt-4 sm:px-6 lg:px-8">
      <h1 className="sr-only">Genres</h1>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 md:grid-cols-4">
        {GENRE_PAGES.map((g) => (
          <li key={g.slug}>
            <Link
              href={`/genre/${g.slug}`}
              className="flex h-20 items-center justify-center rounded-xl bg-surface px-3 text-center font-semibold transition hover:bg-white hover:text-black focus-visible:bg-white focus-visible:text-black sm:h-24"
            >
              {g.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
