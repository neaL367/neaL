import 'server-only';

import { cacheLife, cacheTag } from 'next/cache';
import type { PostSummary } from '@/types/post';
import { sortByPublishedAt, toSummaries, type PostEntry } from '@/lib/post-collection';

/**
 * Cached reads shared by every post collection.
 *
 * A collection differs from another only in which folder it globs and which
 * cache tag it invalidates on. Both of those are serializable, so they come in
 * as arguments here rather than being duplicated per collection.
 *
 * `import.meta.glob` needs a literal path, so the folder itself cannot be a
 * parameter — each collection registers its own glob and hands the resulting
 * entries in. Everything downstream of that is shared.
 */

/**
 * All published posts, newest first.
 *
 * The entries array is part of the cache key, which is what makes this safe to
 * share: two collections can never read each other's cached list.
 */
export async function queryPublished(entries: PostEntry[], tag: string): Promise<PostSummary[]> {
  'use cache';
  cacheLife('days');
  cacheTag(tag);

  return toSummaries(entries);
}

export async function queryBySlug(
  entries: PostEntry[],
  tag: string,
  slug: string,
): Promise<PostSummary | null> {
  'use cache';
  cacheLife('days');
  cacheTag(tag, `${tag}-${slug}`);

  const entry = entries.find((candidate) => candidate.slug === slug);
  if (!entry) return null;

  return { slug: entry.slug, metadata: entry.metadata };
}

export async function querySearch(
  entries: PostEntry[],
  tag: string,
  query: string,
): Promise<PostSummary[]> {
  'use cache';
  cacheLife('days');
  cacheTag(tag);

  const q = query.toLowerCase().trim();
  if (!q) return toSummaries(entries);

  const matches = entries.filter(({ metadata }) => {
    return (
      metadata.title.toLowerCase().includes(q) || metadata.summary.toLowerCase().includes(q)
    );
  });

  return sortByPublishedAt(
    matches.map(({ slug, metadata }) => ({ slug, metadata })),
    (entry) => entry.metadata.publishedAt,
  );
}
