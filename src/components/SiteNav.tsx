'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

/** The same tabs as the TV app. */
const TABS = [
  { label: 'Home', href: '/' },
  { label: 'Genres', href: '/genres' },
  { label: 'Search', href: '/search' },
  { label: 'Watchlist', href: '/watchlist' },
  { label: 'About', href: '/about' },
];

/** Top bar: the app name beside the tabs. On a narrow screen the tabs sit on their own line. */
export function SiteNav() {
  const pathname = usePathname();
  const isCurrent = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href) || (href === '/genres' && pathname.startsWith('/genre/'));

  return (
    <header className="mx-auto flex w-full max-w-7xl flex-col gap-x-8 gap-y-2 px-4 pb-2 pt-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
      <Link href="/" className="shrink-0 text-xl font-semibold text-primary">
        Movie Recs
      </Link>
      <nav aria-label="Pages">
        <ul className="-mx-2 flex justify-between sm:justify-start sm:gap-1">
          {TABS.map((t) => (
            <li key={t.href}>
              <Link
                href={t.href}
                aria-current={isCurrent(t.href) ? 'page' : undefined}
                className="block rounded-full px-2.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-white aria-[current=page]:bg-accent aria-[current=page]:text-white sm:px-4 sm:py-1.5"
              >
                {t.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
