import { Suspense } from 'react';
import { RowsSkeleton } from '@/components/poster-row';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SectionList } from '@/components/SectionList';
import { genreBySlug } from '@/lib/taxonomy';

export const dynamic = 'force-dynamic';

export default async function GenrePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ filter?: string }>;
}) {
  const { slug } = await params;
  const { filter } = await searchParams;
  const genre = genreBySlug(slug);
  if (!genre) notFound();

  const selected = genre.filters.find((f) => f.label === filter);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
      <div className="mb-4 flex flex-col gap-3 pt-4 sm:flex-row sm:items-center sm:gap-8">
        <h1 className="shrink-0 text-3xl font-semibold">{genre.name}</h1>

      {genre.filters.length > 0 && (
        <nav aria-label={`${genre.name} filters`} className="-mx-4 min-w-0 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0">
          <ul className="flex gap-2">
            {[{ label: 'All', href: `/genre/${genre.slug}`, active: !selected }, ...genre.filters.map((f) => ({
              label: f.label,
              href: `/genre/${genre.slug}?filter=${encodeURIComponent(f.label)}`,
              active: selected?.label === f.label,
            }))].map((chip) => (
              <li key={chip.label} className="shrink-0">
                <Link
                  href={chip.href}
                  aria-current={chip.active ? 'page' : undefined}
                  className={`inline-block rounded-full border px-4 py-1.5 text-sm transition-colors ${
                    chip.active ? 'border-white bg-white text-black' : 'border-border text-muted-foreground hover:border-muted-foreground hover:text-white'
                  }`}
                >
                  {chip.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
      </div>

      <Suspense fallback={<RowsSkeleton rows={4} />}>
        <SectionList genreId={genre.tmdbId} filter={selected} />
      </Suspense>
    </div>
  );
}
