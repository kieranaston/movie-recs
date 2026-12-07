'use client';

import { useActionState } from 'react';
import { login } from './actions';

export function LoginForm() {
  const [error, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="flex flex-col gap-3">
      <input
        type="password"
        name="password"
        required
        autoComplete="current-password"
        aria-label="Password"
        placeholder="Password"
        className="w-full max-w-sm rounded-full border-2 border-transparent bg-surface px-5 py-3 text-white outline-none placeholder:text-muted-foreground focus:border-white"
      />
      <button
        type="submit"
        disabled={pending}
        className="self-start rounded-full bg-accent px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-white hover:text-black disabled:opacity-60"
      >
        Sign in
      </button>
      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
    </form>
  );
}
