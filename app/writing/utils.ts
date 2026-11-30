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
import { queryBySlug, queryPublished, querySearch } from '@/lib/post-queries';

export type { MDXModule, PostListItem };

// ─── Turbopack Glob Imports ──────────────────────────────────────────────────
//
// `import.meta.glob` is Turbopack's Vite-compatible module collector. The
// `eager` overload returns modules directly and the lazy overload returns
// thunks, and both are generic over the module shape — so the calls below are
// typed by `MDXModule` rather than cast with `as`.
//
// The path must be a literal, which is why each collection owns its own globs
// and only the work after this point is shared.

/** Frontmatter and body of every post, imported at build time. */
const eagerModules = import.meta.glob<MDXModule>('./posts/*.mdx', { eager: true });

/** The same set as lazy thunks, so a post body is only loaded when rendered. */
const lazyLoaders = import.meta.glob<MDXModule>('./posts/*.mdx');

const TAG = 'posts';

/** Everything under `./posts`, undated drafts excluded. */
function getEntries() {
  return toPostEntries(eagerModules, 'posts');
}

// ─── Queries ─────────────────────────────────────────────────────────────────

/**
 * Rendered synchronously so the list lands in the same commit as the page.
 * That keeps the shared `post-title-*` names available to the navigation's
 * view transition snapshot.
 */
export function getPostListItems(): PostListItem[] {
  return toListItems(getEntries());
}

export async function getPublishedPosts(): Promise<PostSummary[]> {
  return queryPublished(getEntries(), TAG);
}

export async function searchPosts(query: string): Promise<PostSummary[]> {
  return querySearch(getEntries(), TAG, query);
}

export async function getPostBySlug(slug: string): Promise<PostSummary | null> {
  return queryBySlug(getEntries(), TAG, slug);
}

export const getPostContent = cache(async function getPostContent(slug: string): Promise<Post> {
  const loader = lazyLoaders[`./posts/${slug}.mdx`];

  if (!loader) {
    throw new Error(`Unknown post slug: ${slug}`);
  }

  const mod = await loader();

  return {
    slug,
    metadata: toMetadata(mod.metadata),
    content: mod.default as MDXContent,
  };
});

export const getReadingInfo = cache(async function getReadingInfo() {
  return null;
});

// ─── Aliases (backward compat) ───────────────────────────────────────────────

export const getPostMetadata = getPostBySlug;
export const getWritingPost = getPostContent;
export const getWritingPostSummaries = getPublishedPosts;
export const getPostReadingTime = getReadingInfo;
