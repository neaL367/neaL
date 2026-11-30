import type { MetadataRoute } from 'next';
import { getPublishedPosts } from '@/app/writing/utils';
import { getPublishedDevlogs } from '@/app/devlog/utils';

export const baseUrl = 'https://neal367.site';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, devlogs] = await Promise.all([getPublishedPosts(), getPublishedDevlogs()]);

  const writings: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${baseUrl}/writing/${post.slug}`,
    lastModified: post.metadata.publishedAt,
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));

  const devlogEntries: MetadataRoute.Sitemap = devlogs.map((post) => ({
    url: `${baseUrl}/devlog/${post.slug}`,
    lastModified: post.metadata.publishedAt,
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));

  const now = new Date();

  const routes: MetadataRoute.Sitemap = ['', '/writing', '/devlog'].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: now,
    changeFrequency: 'weekly' as const,
    priority: 1,
  }));

  return [...routes, ...writings, ...devlogEntries];
}
