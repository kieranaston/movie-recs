'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';

/**
 * A movie opened from a list fills the screen, as in the TV app. Back goes back in history, so the list
 * underneath (never unmounted) is exactly where you left it. Also closes on Escape.
 */
export function MovieModal({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') router.back();
    };
    document.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const previous = document.activeElement as HTMLElement | null;
    closeButton.current?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      previous?.focus({ preventScroll: true }); // back to the poster you opened
    };
  }, [router]);

  return (
    <div role="dialog" aria-modal="true" aria-label="Movie details" className="fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-background">
      <button
        ref={closeButton}
        type="button"
        onClick={() => router.back()}
        className="fixed left-3 top-3 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur hover:bg-black"
        aria-label="Back"
      >
        <ArrowLeft className="h-5 w-5" />
      </button>
      {children}
    </div>
  );
}
