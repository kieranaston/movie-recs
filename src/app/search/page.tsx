import { Suspense } from 'react';
import { SearchScreen } from './SearchScreen';

export default function SearchPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-12 pt-4 sm:px-6 lg:px-8">
      <h1 className="sr-only">Search</h1>
      <Suspense>
        <SearchScreen />
      </Suspense>
    </div>
  );
}
