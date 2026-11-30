import 'server-only';

import { cache } from 'react';
import { cacheLife, cacheTag } from 'next/cache';
import type { Post } from '@/types/post';
import type { MDXContent } from 'mdx/types';
import {
  toListItems,
  toMetadata,
  toPostEntries,
  toSummaries,
  type MDXModule,
  type PostListItem,
} from '@/lib/post-collection';

/**
 * The devlog collection: the running record of building Aincrad.
 *
 * Separate from `/writing` on purpose. `writing` collects essays that stand on
 * their own; a devlog is a series where order is the point and each entry makes
 * more sense having read the last. Keeping them in their own folder means the
 * two lists sort, paginate, and read independently without a discriminator
 * field, and a new entry never displaces an essay on the writing page.
 */

const eagerModules = import.meta.glob<MDXModule>('./posts/*.mdx', { eager: true });
const lazyLoaders = import.meta.glob<MDXModule>('./posts/*.mdx');

function getEntries() {
  return toPostEntries(eagerModules, 'posts');
}

export function getDevlogListItems(): PostListItem[] {
  return toListItems(getEntries());
}

export async function getPublishedDevlogs() {
  'use cache';
  cacheLife('days');
  cacheTag('devlog');

  return toSummaries(getEntries());
}

export async function getDevlogBySlug(slug: string) {
  'use cache';
  cacheLife('days');
  cacheTag('devlog', `devlog-${slug}`);

  const entry = getEntries().find((e) => e.slug === slug);
  if (!entry) return null;

  return { slug: entry.slug, metadata: entry.metadata };
}

export const getDevlogContent = cache(async function getDevlogContent(slug: string): Promise<Post> {
  const loader = lazyLoaders[`./posts/${slug}.mdx`];

  if (!loader) {
    throw new Error(`Unknown devlog slug: ${slug}`);
  }

  const mod = await loader();

  return {
    slug,
    metadata: toMetadata(mod.metadata),
    content: mod.default as MDXContent,
  };
});
