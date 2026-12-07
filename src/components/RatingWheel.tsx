'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown, ChevronUp, Star } from 'lucide-react';
import { saveRating } from '@/app/rating-actions';

// The wheel runs 0–10 in half points; 0 means "no rating". Same behaviour as the TV app.
const STEP = 0.5;
const MAX = 10;
const START = 7;

const label = (v: number) => (v < STEP || v > MAX ? (v === 0 ? '—' : '') : v.toFixed(1));

export function RatingWheel({ tmdbId, rating: initial, className = '' }: { tmdbId: number; rating: number | null; className?: string }) {
  const [rating, setRating] = useState(initial);
  const [draft, setDraft] = useState<number | null>(null); // null = wheel closed
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const wheel = useRef<HTMLDivElement>(null);
  const open = draft !== null;

  const step = (by: number) => setDraft((v) => (v === null ? v : Math.min(MAX, Math.max(0, v + by))));

  useEffect(() => {
    if (!open) return;
    wheel.current?.focus();
    // Capture phase, so Escape closes the wheel without also closing the movie popup.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      setDraft(null);
    };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, [open]);

  const save = () => {
    const next = draft || null;
    const previous = rating;
    setDraft(null);
    setRating(next);
    startTransition(async () => {
      try {
        await saveRating(tmdbId, next);
      } catch {
        setRating(previous);
        router.push('/about?locked=1'); // editing is owner-only
      }
    });
  };

  if (draft === null) {
    return (
      <button type="button" disabled={pending} onClick={() => setDraft(rating ? Math.round(rating * 2) / 2 : START)} className={className}>
        <Star className="h-4 w-4" />
        <span>{rating ? `Your rating ${rating.toFixed(1)}` : 'Rate'}</span>
      </button>
    );
  }

  const arrow = 'rounded-full p-2 text-muted-foreground hover:text-white disabled:opacity-30';
  return (
    <div className="inline-flex flex-col items-center gap-1 rounded-2xl border border-muted-foreground/60 px-6 py-2">
      <button type="button" aria-label="Higher" className={arrow} disabled={draft >= MAX} onClick={() => step(STEP)}>
        <ChevronUp className="h-5 w-5" />
      </button>
      <div
        ref={wheel}
        role="spinbutton"
        tabIndex={0}
        aria-label="Your rating"
        aria-valuemin={0}
        aria-valuemax={MAX}
        aria-valuenow={draft}
        aria-valuetext={draft ? draft.toFixed(1) : 'No rating'}
        onKeyDown={(e) => {
          if (e.key === 'ArrowUp') step(STEP);
          else if (e.key === 'ArrowDown') step(-STEP);
          else if (e.key === 'Enter') save();
          else return;
          e.preventDefault();
        }}
        className="w-16 text-center tabular-nums outline-none"
      >
        <div className="h-5 text-sm text-muted-foreground/50">{label(draft + STEP)}</div>
        <div className="text-2xl font-bold text-white">{label(draft)}</div>
        <div className="h-5 text-sm text-muted-foreground/50">{draft > 0 ? label(draft - STEP) : ''}</div>
      </div>
      <button type="button" aria-label="Lower" className={arrow} disabled={draft <= 0} onClick={() => step(-STEP)}>
        <ChevronDown className="h-5 w-5" />
      </button>
      <button type="button" onClick={save} className="rounded-full bg-white px-5 py-1.5 text-sm font-medium text-black">
        Save
      </button>
    </div>
  );
}
