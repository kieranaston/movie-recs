import { error, guard, parseId } from '@/lib/api';
import { requestIsOwner } from '@/lib/auth';
import { clearRating, getRating, isValidRating, setRating } from '@/lib/ratings';

type Ctx = RouteContext<'/api/v1/ratings/[id]'>;

/** GET /api/v1/ratings/<tmdbId> → { rating }, null when unrated. */
export async function GET(request: Request, ctx: Ctx) {
  const denied = await guard(request);
  if (denied) return denied;

  const tmdbId = parseId((await ctx.params).id);
  if (!tmdbId) return error(404, 'Not found');
  return Response.json({ rating: await getRating(tmdbId) });
}

/** PUT /api/v1/ratings/<tmdbId> {rating} — 204, 400 for a bad rating, or 404 if not a real movie. */
export async function PUT(request: Request, ctx: Ctx) {
  const denied = await guard(request);
  if (denied) return denied;
  if (!requestIsOwner(request)) return error(401, 'Sign in required');

  const body = (await request.json().catch(() => null)) as { rating?: unknown } | null;
  if (!isValidRating(body?.rating)) return error(400, 'Rating must be 0.5 to 10 in half points');

  const tmdbId = parseId((await ctx.params).id);
  if (!tmdbId || !(await setRating(tmdbId, body.rating))) return error(404, 'Not found');
  return new Response(null, { status: 204 });
}

/** DELETE /api/v1/ratings/<tmdbId> — idempotent remove. 204. */
export async function DELETE(request: Request, ctx: Ctx) {
  const denied = await guard(request);
  if (denied) return denied;
  if (!requestIsOwner(request)) return error(401, 'Sign in required');

  const tmdbId = parseId((await ctx.params).id);
  if (!tmdbId) return error(404, 'Not found');
  await clearRating(tmdbId);
  return new Response(null, { status: 204 });
}
