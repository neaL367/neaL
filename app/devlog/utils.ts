import 'server-only';

import { cache } from 'react';
import type { Post, PostSummary } from '@/types/post';
import type { MDXContent } from 'mdx/types';
import {
  toListItems,
  toMetadata,
  toPostEntries,
  type MDXModule,
  type PostListItem,
} from '@/lib/post-collection';
import { queryBySlug, queryPublished } from '@/lib/post-queries';

/**
 * The devlog collection: the running record of building Aincrad.
 *
 * Separate from `/writing` on purpose. `writing` collects essays that stand on
 * their own; a devlog is a series where order is the point, and each entry
 * makes more sense having read the last. Separate folders mean the two lists
 * sort and read independently without a discriminator on the frontmatter, and
 * a new entry never displaces an essay on the writing page.
 */

const eagerModules = import.meta.glob<MDXModule>('./posts/*.mdx', { eager: true });
const lazyLoaders = import.meta.glob<MDXModule>('./posts/*.mdx');

const TAG = 'devlog';

function getEntries() {
  return toPostEntries(eagerModules, 'posts');
}

export function getDevlogListItems(): PostListItem[] {
  return toListItems(getEntries());
}

export async function getPublishedDevlogs(): Promise<PostSummary[]> {
  return queryPublished(getEntries(), TAG);
}

export async function getDevlogBySlug(slug: string): Promise<PostSummary | null> {
  return queryBySlug(getEntries(), TAG, slug);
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
