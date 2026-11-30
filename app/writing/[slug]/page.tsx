import { Suspense } from 'react';
import type { CSSProperties } from 'react';
import { Link } from '@/components/link';
import { Article, ArticleSkeleton, articleMetadata } from '@/components/article';
import { getPostMetadata, getWritingPost, getWritingPostSummaries } from '@/app/writing/utils';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';

const SECTION = 'writing' as const;
const BACK_LABEL = 'Writing';

export async function generateStaticParams() {
  const posts = await getWritingPostSummaries();
  return posts.filter((p) => p.metadata.publishedAt?.trim()).map((post) => ({ slug: post.slug }));
}

export async function generateMetadata(props: PageProps<'/writing/[slug]'>): Promise<Metadata> {
  const { slug } = await props.params;
  if (!slug) notFound();

  const post = await getPostMetadata(slug);
  if (!post || !post.metadata.publishedAt?.trim()) notFound();

  return articleMetadata(post.metadata, SECTION, slug);
}

async function WritingArticle({ slug }: { slug: string }) {
  let post;
  try {
    post = await getWritingPost(slug);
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

export default function Page({ params }: PageProps<'/writing/[slug]'>) {
  return (
    <section className="relative">
      <div className="mb-5">
        <Link
          href="/writing"
          data-testid="writing-post-shell-marker"
          style={
            {
              viewTransitionName: 'writing-title',
              display: 'inline-block',
              width: 'fit-content',
            } as CSSProperties
          }
          className="text-xs font-medium uppercase tracking-wider text-zinc-400 hover:text-zinc-900 dark:text-zinc-500 dark:hover:text-zinc-100 transition-colors"
        >
          {BACK_LABEL}
        </Link>
      </div>
      <Suspense fallback={<ArticleSkeleton label="Loading article" />}>
        {params.then(({ slug }) => (
          <WritingArticle slug={slug} />
        ))}
      </Suspense>
    </section>
  );
}
