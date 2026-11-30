import 'server-only';

import { cache } from 'react';
import { cacheLife, cacheTag } from 'next/cache';
import type { Post, PostSummary } from '@/types/post';
import type { MDXContent } from 'mdx/types';
import {
  sortByPublishedAt,
  toListItems,
  toMetadata,
  toPostEntries,
  toSummaries,
  type MDXModule,
  type PostListItem,
} from '@/lib/post-collection';

export type { MDXModule };

// ─── Turbopack Glob Imports ──────────────────────────────────────────────────
//
// `import.meta.glob` is Turbopack's Vite-compatible module collector. The
// `eager` overload returns modules directly and the lazy overload returns
// thunks, and both are generic over the module shape — so the calls below are
// typed by `MDXModule` rather than cast with `as`.

/** Frontmatter and body of every post, imported at build time. */
const eagerModules = import.meta.glob<MDXModule>('./posts/*.mdx', { eager: true });

/** The same set as lazy thunks, so a post body is only loaded when rendered. */
const lazyLoaders = import.meta.glob<MDXModule>('./posts/*.mdx');

/** Everything under `./posts`, undated drafts excluded. */
function getPostEntries() {
  return toPostEntries(eagerModules, 'posts');
}

// ─── Queries ─────────────────────────────────────────────────────────────────

/**
 * Rendered synchronously so the list lands in the same commit as the page.
 * That keeps the shared `post-title-*` names available to the navigation's
 * view transition snapshot.
 */
export function getPostListItems(): PostListItem[] {
  return toListItems(getPostEntries());
}

export async function getPublishedPosts(): Promise<PostSummary[]> {
  'use cache';
  cacheLife('days');
  cacheTag('posts');

  return toSummaries(getPostEntries());
}

export async function searchPosts(query: string): Promise<PostSummary[]> {
  'use cache';
  cacheLife('days');
  cacheTag('posts');

  const q = query.toLowerCase().trim();
  if (!q) return getPublishedPosts();

  const matches = getPostEntries().filter(({ metadata }) => {
    return (
      metadata.title.toLowerCase().includes(q) || metadata.summary.toLowerCase().includes(q)
    );
  });

  return sortByPublishedAt(
    matches.map(({ slug, metadata }) => ({ slug, metadata })),
    (entry) => entry.metadata.publishedAt,
  );
}

export async function getPostBySlug(slug: string): Promise<PostSummary | null> {
  'use cache';
  cacheLife('days');
  cacheTag('posts', `post-${slug}`);

  const entry = getPostEntries().find((e) => e.slug === slug);
  if (!entry) return null;

  return { slug: entry.slug, metadata: entry.metadata };
}

export const getPostContent = cache(async function getPostContent(slug: string): Promise<Post> {
  const targetPath = `./posts/${slug}.mdx`;
  const loader = lazyLoaders[targetPath];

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

export type { PostListItem };
