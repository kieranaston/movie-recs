'use client';

import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search } from 'lucide-react';
import { CatalogMovieCard, type PosterMovie } from '@/components/CatalogMovieCard';
import { EmptyState } from '@/components/EmptyState';
import { GridSkeleton, POSTER_GRID } from '@/components/poster-row';

const TYPING_PAUSE_MS = 350; // same as the TV app

interface Results {
  query: string;
  movies: PosterMovie[];
  page: number;
  totalPages: number;
  failed?: boolean;
}

async function fetchPage(query: string, page: number, signal?: AbortSignal) {
  const res = await fetch(`/api/v1/search?q=${encodeURIComponent(query)}&page=${page}`, { signal });
  if (!res.ok) throw new Error(`Search failed: ${res.status}`);
  return (await res.json()) as { movies: PosterMovie[]; page: number; totalPages: number };
}

export function SearchScreen() {
  const initial = useSearchParams().get('q') ?? '';
  const [text, setText] = useState(initial);
  const [results, setResults] = useState<Results | null>(null);
  const [attempt, setAttempt] = useState(0);
  const end = useRef<HTMLDivElement>(null);
  const query = text.trim().slice(0, 100);
  const current = results?.query === query ? results : null;

  useEffect(() => {
    if (!query) return;
    const abort = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const r = await fetchPage(query, 1, abort.signal);
        setResults({ query, ...r });
      } catch {
        if (!abort.signal.aborted) setResults({ query, movies: [], page: 1, totalPages: 0, failed: true });
      }
    }, TYPING_PAUSE_MS);
    return () => {
      clearTimeout(timer);
      abort.abort();
    };
  }, [query, attempt]);

  // Nearing the end of the grid loads the next page.
  useEffect(() => {
    const marker = end.current;
    if (!marker || !current || current.page >= current.totalPages) return;
    let loading = false;
    const observer = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting || loading) return;
        loading = true;
        try {
          const r = await fetchPage(current.query, current.page + 1);
          setResults((prev) => {
            if (prev !== current) return prev; // a newer search replaced this one
            const seen = new Set(prev.movies.map((m) => m.tmdbId));
            return { ...prev, page: r.page, totalPages: r.totalPages, movies: [...prev.movies, ...r.movies.filter((m) => !seen.has(m.tmdbId))] };
          });
        } catch {
          loading = false; // keep what's shown; scrolling to the end again retries
        }
      },
      { rootMargin: '600px' }
    );
    observer.observe(marker);
    return () => observer.disconnect();
  }, [current]);

  const type = (value: string) => {
    setText(value);
    const q = value.trim();
    // Keeps the address shareable and lets Back return to the same search.
    window.history.replaceState(null, '', q ? `/search?q=${encodeURIComponent(q)}` : '/search');
  };

  return (
    <>
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          (document.activeElement as HTMLElement | null)?.blur(); // Enter closes the phone keyboard
        }}
        className="mb-6 max-w-xl"
      >
        <label className="flex items-center gap-3 rounded-full border-2 border-transparent bg-surface px-5 py-3 focus-within:border-white">
          <Search className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
          <input
            type="search"
            enterKeyHint="search"
            aria-label="Search movies"
            placeholder="Search movies"
            value={text}
            onChange={(e) => type(e.target.value)}
            autoFocus={!initial}
            maxLength={100}
            className="w-full min-w-0 bg-transparent font-semibold text-white outline-none placeholder:text-muted-foreground"
          />
        </label>
      </form>

      {!query ? (
        <EmptyState title="Find a movie" subtitle="Type a title to search." />
      ) : !current ? (
        <GridSkeleton />
      ) : current.failed ? (
        <EmptyState title="Couldn't reach the server.">
          <button
            type="button"
            onClick={() => {
              setResults(null);
              setAttempt((n) => n + 1);
            }}
            className="mt-5 rounded-full bg-accent px-5 py-2 text-sm font-medium"
          >
            Try again
          </button>
        </EmptyState>
      ) : current.movies.length === 0 ? (
        <EmptyState title="No results" subtitle={`Nothing matched “${query}”.`} />
      ) : (
        <div className={POSTER_GRID}>
          {current.movies.map((m) => (
            <CatalogMovieCard key={m.tmdbId} movie={m} />
          ))}
        </div>
      )}
      <div ref={end} aria-hidden="true" />
    </>
  );
}
