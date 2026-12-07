import { GridSkeleton } from '@/components/poster-row';

/** Shown while the list loads, so choosing the tab responds instantly. */
export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-12 pt-4 sm:px-6 lg:px-8">
      <GridSkeleton />
    </div>
  );
}
