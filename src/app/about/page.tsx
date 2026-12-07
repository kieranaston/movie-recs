import type { Metadata } from 'next';
import Image from 'next/image';
import { isOwner } from '@/lib/owner';
import { LoginForm } from './LoginForm';
import { logout } from './actions';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'About · Movie Recs' };

const link = 'underline underline-offset-2 hover:text-white';

/** Owner sign-in, plus the attribution required by the TMDB API terms (and IMDb for the ratings). */
export default async function AboutPage({ searchParams }: { searchParams: Promise<{ locked?: string }> }) {
  const { locked } = await searchParams;
  const signedIn = await isOwner();
  return (
    <div className="mx-auto max-w-7xl px-4 pb-12 pt-6 sm:px-6 lg:px-8">
      <div className="max-w-xl">
        <h1 className="sr-only">About</h1>
        {signedIn ? (
          <form action={logout}>
            <h2 className="mb-3 font-semibold">Signed in — you can change the watchlist.</h2>
            <button className="rounded-full bg-accent px-5 py-2 text-sm font-medium hover:bg-white hover:text-black">Sign out</button>
          </form>
        ) : (
          <>
            <h2 className="font-semibold">Owner sign-in</h2>
            <p className="mb-3 mt-1 text-sm text-muted-foreground">Needed to change the watchlist. Browsing works without it.</p>
            {locked && (
              <p role="status" className="mb-3 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-sm text-amber-200">
                Sign in to change the watchlist. Only the owner can.
              </p>
            )}
            <LoginForm />
          </>
        )}

        <Image src="/tmdb-logo.svg" alt="The Movie Database (TMDB)" width={216} height={28} unoptimized className="mt-10 h-7 w-auto" />
        <p className="mt-6 font-semibold">This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
        <div className="mt-2 space-y-2 text-sm text-muted-foreground">
          <p>
            Movie data and images are provided by The Movie Database (
            <a href="https://www.themoviedb.org" target="_blank" rel="noopener noreferrer" className={link}>themoviedb.org</a>).
          </p>
          <p>
            Ratings information courtesy of IMDb (
            <a href="https://www.imdb.com" target="_blank" rel="noopener noreferrer" className={link}>imdb.com</a>). Used with permission.
          </p>
          <p>Inter typeface © The Inter Project Authors, SIL Open Font License 1.1.</p>
        </div>
      </div>
    </div>
  );
}
