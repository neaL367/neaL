import type { PostFrontmatter } from '@/types/metadata';

/**
 * The set of slugs that resolve to a real, published post — readable from Proxy.
 *
 * With Cache Components the prerendered shell commits a `200` before the page's
 * `notFound()` can run, so an unknown slug streams the not-found UI under a
 * `200` status. Next's own guidance is to settle that before streaming starts,
 * and the only hook that runs earlier is Proxy.
 *
 * Proxy cannot use `'use cache'` (directive transforms do not apply there) but
 * `import.meta.glob` is a compile-time transform, so the module map is inlined
 * into the bundle and the lookups below are plain Set reads. No I/O per request.
 *
 * This deliberately mirrors `toPostEntries` rather than importing it: that module
 * pulls in the whole collection pipeline, and Proxy should stay small.
 */

type FrontmatterOnly = { metadata: PostFrontmatter };

const writingModules = import.meta.glob<FrontmatterOnly>('../app/writing/posts/*.mdx', {
  eager: true,
});

const devlogModules = import.meta.glob<FrontmatterOnly>('../app/devlog/posts/*.mdx', {
  eager: true,
});

export type Section = 'writing' | 'devlog';

/** An empty `publishedAt` is the draft switch, so drafts are not routable. */
function publishedSlugs(modules: Record<string, FrontmatterOnly>): Set<string> {
  const slugs = new Set<string>();

  for (const [path, mod] of Object.entries(modules)) {
    if (!mod.metadata?.publishedAt?.trim()) continue;
    slugs.add(path.slice(path.lastIndexOf('/') + 1, -'.mdx'.length));
  }

  return slugs;
}

export const publishedSlugSets: Record<Section, Set<string>> = {
  writing: publishedSlugs(writingModules),
  devlog: publishedSlugs(devlogModules),
};
