import { isCommitType } from '@/lib/commit';
import type { Metadata, PostFrontmatter } from '@/types/metadata';
import type { PostSummary } from '@/types/post';

/**
 * Shared machinery for a folder of MDX posts.
 *
 * Both `/writing` and `/devlog` are the same thing underneath — a directory of
 * `.mdx` files with frontmatter, listed newest first. Only the folder differs,
 * and `import.meta.glob` has to be called with a literal path, so each
 * collection keeps its own module-level globs and hands the results here.
 */

export type MDXModule = {
  metadata: PostFrontmatter;
  default: unknown;
};

export type PostEntry = {
  slug: string;
  metadata: Metadata;
};

/**
 * Read a date-only string as UTC.
 *
 * A bare `2026-04-24` fed to `new Date` is parsed as UTC midnight, but
 * `2026-04-24T00:00:00` (no offset) is parsed as *local* midnight. Appending
 * the offset explicitly keeps the value independent of the build machine's
 * timezone, which is what the RSS feed and sitemap need.
 */
export function parseDate(value: string): Date {
  return new Date(/[zZ]|[+-]\d{2}:?\d{2}$/.test(value) ? value : `${value}Z`);
}

export function formatDate(date?: string): string {
  if (!date) return '';
  return parseDate(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function parseTime(publishedAt?: string): number {
  if (!publishedAt) return 0;
  const time = parseDate(publishedAt).getTime();
  return Number.isFinite(time) ? time : 0;
}

export function sortByPublishedAt<T>(items: T[], getPublishedAt: (item: T) => string): T[] {
  return items.toSorted((a, b) => parseTime(getPublishedAt(b)) - parseTime(getPublishedAt(a)));
}

/** Frontmatter to the shape the rest of the app consumes, with fallbacks. */
export function toMetadata(frontmatter?: PostFrontmatter): Metadata {
  return {
    title: frontmatter?.title ?? '',
    summary: frontmatter?.summary ?? '',
    publishedAt: frontmatter?.publishedAt ?? '',
    author: frontmatter?.author ?? 'Neal367',
    // Empty strings become undefined so a badge renders on presence, not on
    // truthiness of a stray whitespace value. An unrecognised type is dropped
    // here rather than in the badge: by the time it reaches the renderer the
    // only remaining failure mode is silence, and a typo in frontmatter should
    // not be able to produce a post that looks untagged.
    type: isCommitType(frontmatter?.type?.trim()) ? frontmatter.type.trim() : undefined,
    scope: frontmatter?.scope?.trim() || undefined,
    formattedDate: formatDate(frontmatter?.publishedAt),
  };
}

/**
 * Turn a glob's module map into entries, dropping anything undated.
 *
 * An empty `publishedAt` is the draft switch: the post compiles, but never
 * appears in a list, the sitemap, or the feed.
 */
export function toPostEntries(modules: Record<string, MDXModule>, folder: string): PostEntry[] {
  // Both affixes are fixed for the whole map, so they are computed once rather
  // than rebuilt inside the iteration. Slice rather than regex: the folder name
  // is ours, but a path is not a pattern, and escaping it correctly is work
  // nobody should have to verify.
  const prefix = `./${folder}/`;
  const suffix = '.mdx';

  return Object.entries(modules)
    .map(([path, mod]) => ({
      slug: path.slice(prefix.length, path.endsWith(suffix) ? -suffix.length : undefined),
      metadata: toMetadata(mod.metadata),
    }))
    .filter((entry) => Boolean(entry.metadata.publishedAt));
}

/**
 * The subset of a post the list renders.
 *
 * Derived from `Metadata` rather than restated, so a field added there becomes
 * available to the list without a second place to remember.
 */
export type PostListItem = Pick<
  Metadata,
  'title' | 'publishedAt' | 'formattedDate' | 'type' | 'scope'
> & {
  slug: string;
};

function toListItem({ slug, metadata }: PostEntry): PostListItem {
  return {
    slug,
    title: metadata.title,
    publishedAt: metadata.publishedAt,
    formattedDate: metadata.formattedDate,
    type: metadata.type,
    scope: metadata.scope,
  };
}

export function toSummaries(entries: PostEntry[]): PostSummary[] {
  return sortByPublishedAt(
    entries.map(({ slug, metadata }) => ({ slug, metadata })),
    (entry) => entry.metadata.publishedAt,
  );
}

export function toListItems(entries: PostEntry[]): PostListItem[] {
  return sortByPublishedAt(entries.map(toListItem), (item) => item.publishedAt);
}
