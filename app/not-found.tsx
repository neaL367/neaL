import type { Metadata } from 'next';
import { Link } from '@/components/link';

/**
 * The site's 404.
 *
 * Reached two ways: an unmatched URL, and a post slug that resolves to nothing
 * (`proxy.ts` rewrites those here so the status and the UI agree instead of
 * answering 404 with a body of plain text).
 *
 * The words are the old ones, kept because they were accurate. What changed is
 * that the page now says what can be done next: a reader arriving from a dead
 * link is holding a stale URL, and the two indexes are where the content
 * actually lives. The nav repeats the site's own type scale so the page reads
 * as part of the site rather than as a browser error.
 */

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false, follow: true },
};

const SECTION_LINKS = [
  { href: '/writing' as const, label: 'Writing', hint: 'Essays and reflections' },
  { href: '/devlog' as const, label: 'Devlog', hint: 'Building aincrad' },
];

export default function NotFound() {
  return (
    <section className="flex min-h-[70dvh] flex-col justify-center">
      <p className="mb-4 text-xs font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
        404
      </p>

      <h1 className="mb-4 text-2xl font-medium tracking-normal text-balance text-zinc-900 dark:text-zinc-100">
        This page doesn&apos;t exist.
      </h1>

      <p className="mb-10 max-w-[46ch] text-pretty text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
        The link may be out of date, or the post may have been moved or
        unpublished. Everything published lives in one of the two indexes below.
      </p>

      <nav aria-label="Site sections">
        <ul className="mb-10 flex flex-col gap-1">
          {SECTION_LINKS.map(({ href, label, hint }) => (
            <li key={href}>
              <Link
                href={href}
                className="post-link inline-flex items-baseline gap-2.5 py-1 text-sm font-medium text-zinc-800 transition-colors hover:text-zinc-950 dark:text-zinc-200 dark:hover:text-zinc-50"
              >
                {label}
                <span className="text-xs text-zinc-400 dark:text-zinc-500">{hint}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <Link
        href="/"
        className="link-animate text-sm text-zinc-600 dark:text-zinc-400"
      >
        Back to the home page
      </Link>
    </section>
  );
}
