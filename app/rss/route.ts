import { baseUrl } from '@/app/sitemap';
import { getPublishedPosts } from '@/app/writing/utils';
import { getPublishedDevlogs } from '@/app/devlog/utils';

function escapeXml(s: string) {
  return s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

export async function GET() {
  const [posts, devlogs] = await Promise.all([getPublishedPosts(), getPublishedDevlogs()]);

  // One feed, newest first, so a reader does not have to subscribe twice.
  const combined = [
    ...posts.map((post) => ({ ...post, section: 'writing' })),
    ...devlogs.map((post) => ({ ...post, section: 'devlog' })),
  ].sort(
    (a, b) =>
      new Date(`${b.metadata.publishedAt}Z`).getTime() -
      new Date(`${a.metadata.publishedAt}Z`).getTime(),
  );

  const itemsXml = combined
    .map((post) => {
      const title = escapeXml(post.metadata.title);
      const link = `${baseUrl}/${post.section}/${post.slug}`;
      const description = escapeXml(post.metadata.summary ?? '');
      // Treated as UTC so the feed does not shift by the build machine's
      // timezone offset.
      const pubDate = new Date(`${post.metadata.publishedAt}Z`).toUTCString();

      return `<item>
  <title>${title}</title>
  <link>${link}</link>
  <guid isPermaLink="true">${link}</guid>
  <description>${description}</description>
  <pubDate>${pubDate}</pubDate>
</item>`;
    })
    .join('\n');

  const rssFeed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${escapeXml('Neal367')}</title>
    <link>${baseUrl}</link>
    <description>${escapeXml('Neal367 RSS feed')}</description>
    <language>en-us</language>
    ${itemsXml}
  </channel>
</rss>`;

  return new Response(rssFeed, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
