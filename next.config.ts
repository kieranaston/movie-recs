import type { NextConfig } from 'next';

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()' },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // The sign-in page moved onto About.
  redirects: async () => [{ source: '/login', destination: '/about', permanent: false }],
  headers: async () => [{ source: '/:path*', headers: securityHeaders }],
  // TMDB already serves resized images, so skip Vercel's optimizer and its monthly limit.
  images: { unoptimized: true },
};

export default nextConfig;