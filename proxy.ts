import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { publishedSlugSets, type Section } from '@/lib/published-slugs';

/**
 * Reply 404 for a post URL that resolves to nothing, before streaming starts.
 *
 * Why this exists: the post pages render their `notFound()` correctly, but with
 * Cache Components the prerendered shell has already committed a `200` by the
 * time the slug resolves. The not-found UI is streamed under a `200` with a
 * `noindex` tag — legal per the docs, but it reports as a soft 404 in analytics
 * and every crawler that ignores the tag. The documented fix is to settle the
 * slug before streaming, and Proxy is the only hook that runs that early.
 *
 * Cost is a Set lookup. The slug manifest is a compile-time glob, so this adds
 * no I/O to the request path.
 */

const SLUG_ROUTE = /^\/(writing|devlog)\/([^/?#]+)\/?$/;

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const match = SLUG_ROUTE.exec(pathname);

  if (!match) return NextResponse.next();

  const section = match[1] as Section;
  const slug = decodeURIComponent(match[2]);
  const published = publishedSlugSets[section];

  if (!published?.has(slug)) {
    // Rewrite to an unmatched URL so the app's own not-found page renders —
    // the styled 404, inside the root layout, with the site's nav and fonts —
    // while answering 404. Returning a body here would replace that page with
    // plain text.
    return NextResponse.rewrite(new URL('/not-found', request.url), { status: 404 });
  }

  return NextResponse.next();
}

/**
 * Only the post routes. Without this Proxy runs on every request, static assets
 * included, which the docs explicitly warn can block CSS, JS, and images.
 */
export const config = {
  matcher: ['/writing/:slug*', '/devlog/:slug*'],
};
