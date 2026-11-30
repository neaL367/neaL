import { Suspense } from 'react';
import type { CSSProperties } from 'react';
import { Link } from '@/components/link';
import { getPublishedDevlogs, getDevlogBySlug } from '@/app/devlog/utils';
import { baseUrl } from '@/app/sitemap';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { DevlogArticle, DevlogArticleSkeleton } from './devlog-article';

export async function generateStaticParams() {
  const posts = await getPublishedDevlogs();
  return posts
    .filter((p) => p.metadata.publishedAt?.trim())
    .map((post) => ({ slug: post.slug }));
}

export async function generateMetadata(props: PageProps<'/devlog/[slug]'>): Promise<Metadata> {
  const { slug } = await props.params;
  if (!slug) notFound();

  const post = await getDevlogBySlug(slug);
  if (!post || !post.metadata.publishedAt?.trim()) notFound();

  const { title, publishedAt: publishedTime, summary: description } = post.metadata;
  const canonical = `${baseUrl}/devlog/${slug}`;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      type: 'article',
      publishedTime,
      url: canonical,
      images: [
        {
          url: `${baseUrl}/opengraph-image.jpg`,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [`${baseUrl}/opengraph-image.jpg`],
    },
  };
}

export default function Page({ params }: PageProps<'/devlog/[slug]'>) {
  return (
    <section className="relative">
      <div className="mb-5">
        <Link
          href="/devlog"
          data-testid="devlog-post-shell-marker"
          style={
            {
              viewTransitionName: 'devlog-title',
              display: 'inline-block',
              width: 'fit-content',
            } as CSSProperties
          }
          className="text-xs font-medium uppercase tracking-wider text-zinc-400 hover:text-zinc-900 dark:text-zinc-500 dark:hover:text-zinc-100 transition-colors"
        >
          Devlog
        </Link>
      </div>
      <Suspense fallback={<DevlogArticleSkeleton />}>
        {params.then(({ slug }) => (
          <DevlogArticle slug={slug} />
        ))}
      </Suspense>
    </section>
  );
}
