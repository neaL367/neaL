import { Suspense } from 'react';
import type { CSSProperties } from 'react';
import { Link } from '@/components/link';
import { Article, ArticleSkeleton, articleMetadata } from '@/components/article';
import { getDevlogBySlug, getDevlogContent, getPublishedDevlogs } from '@/app/devlog/utils';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';

const SECTION = 'devlog' as const;
const BACK_LABEL = 'Devlog';

export async function generateStaticParams() {
  const posts = await getPublishedDevlogs();
  return posts.filter((p) => p.metadata.publishedAt?.trim()).map((post) => ({ slug: post.slug }));
}

export async function generateMetadata(props: PageProps<'/devlog/[slug]'>): Promise<Metadata> {
  const { slug } = await props.params;
  if (!slug) notFound();

  const post = await getDevlogBySlug(slug);
  if (!post || !post.metadata.publishedAt?.trim()) notFound();

  return articleMetadata(post.metadata, SECTION, slug);
}

async function DevlogEntry({ slug }: { slug: string }) {
  let post;
  try {
    post = await getDevlogContent(slug);
  } catch {
    notFound();
  }

  if (!post || !post.metadata.publishedAt?.trim()) notFound();

  return (
    <Article
      slug={post.slug}
      metadata={post.metadata}
      content={post.content}
      section={SECTION}
      testIdPrefix={SECTION}
    />
  );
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
          {BACK_LABEL}
        </Link>
      </div>
      <Suspense fallback={<ArticleSkeleton label="Loading devlog entry" />}>
        {params.then(({ slug }) => (
          <DevlogEntry slug={slug} />
        ))}
      </Suspense>
    </section>
  );
}
