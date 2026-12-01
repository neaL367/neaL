import type { CSSProperties } from 'react';
import Image from 'next/image';
import { Link } from '@/components/link';
import { CommitBadge, commitPrefix } from '@/components/commit-badge';
import { baseUrl } from '@/app/sitemap';
import type { Metadata as PostMetadata } from '@/types/metadata';
import type { Metadata } from 'next';
import type { MDXContent } from 'mdx/types';

/**
 * The article body shared by every post collection.
 *
 * `/writing` and `/devlog` differ only in their labels, URLs, and test ids, so
 * the layout lives here once and each route passes what actually differs. The
 * previous arrangement kept two near-identical files that drifted apart on the
 * first edit.
 */

export type Section = 'writing' | 'devlog';

export type ArticleProps = {
  slug: string;
  metadata: PostMetadata;
  content: MDXContent;
  /** Route segment the post lives under, e.g. `writing`. */
  section: Section;
  /** `data-testid` prefix used by the article body. */
  testIdPrefix: string;
};

export function Article({ slug, metadata, content: Content, section, testIdPrefix }: ArticleProps) {
  const canonical = `${baseUrl}/${section}/${slug}`;

  return (
    <>
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            headline: metadata.title,
            datePublished: metadata.publishedAt,
            dateModified: metadata.publishedAt,
            description: metadata.summary,
            url: canonical,
            author: { '@type': 'Person', name: metadata.author },
          }),
        }}
      />
      <div className="mb-10">
        {metadata.type && (
          <div className="mb-3">
            <CommitBadge type={metadata.type} scope={metadata.scope} />
          </div>
        )}
        <h1
          className="text-3xl leading-snug font-medium tracking-normal text-zinc-900 dark:text-zinc-100"
          style={
            {
              viewTransitionName: `${section}-post-title-${slug}`,
              width: 'fit-content',
            } as CSSProperties
          }
        >
          {metadata.title}
        </h1>
        <div className="mt-4 flex items-center gap-2.5 text-xs text-zinc-500 dark:text-zinc-400">
          <Image
            src="/avatar.png"
            alt={metadata.author}
            width={20}
            height={20}
            className="rounded-full object-cover"
          />
          <Link
            href="/"
            style={
              {
                viewTransitionName: 'author-name',
                display: 'inline-block',
                width: 'fit-content',
              } as CSSProperties
            }
            className="font-medium text-zinc-700 transition-colors hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-100"
          >
            {metadata.author}
          </Link>
          <span className="text-zinc-300 dark:text-zinc-700">/</span>
          <span suppressHydrationWarning>{metadata.formattedDate}</span>
        </div>
      </div>
      <article data-testid={`${testIdPrefix}-post-content`}>
        <div className="typeset typeset-docs max-w-[40em]">
          <Content />
        </div>
      </article>
    </>
  );
}

export function ArticleSkeleton({ label }: { label: string }) {
  return (
    <section className="relative" aria-busy="true" aria-label={label}>
      <div className="mb-10">
        <div className="h-12 w-3/4 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
        <div className="mt-6 h-6 w-48 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
      </div>
      <div className="space-y-4" aria-hidden="true">
        <div className="h-5 w-full animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
        <div className="h-5 w-11/12 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
        <div className="h-5 w-4/5 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
      </div>
    </section>
  );
}

/**
 * The Next `Metadata` both collections emit for a list page.
 *
 * `/writing` and `/devlog` differ only in title, description, URL, and alt text,
 * so the four-block openGraph/twitter stanza was duplicated in both page files
 * and would drift on the first edit to either. Generated here instead.
 */
export function sectionIndexMetadata({
  section,
  title,
  description,
  imageAlt,
}: {
  section: Section;
  title: string;
  description: string;
  imageAlt: string;
}): Metadata {
  const url = `${baseUrl}/${section}`;
  const ogTitle = `${title} | Neal367`;
  const image = `${baseUrl}/opengraph-image.jpg`;

  return {
    title,
    description,
    openGraph: {
      title: ogTitle,
      description,
      url,
      siteName: 'Neal367',
      locale: 'en_US',
      type: 'website',
      images: [{ url: image, width: 1200, height: 630, alt: imageAlt }],
    },
    twitter: {
      card: 'summary_large_image',
      title: ogTitle,
      description,
      creator: '@NL367',
      images: [image],
    },
  };
}

/** The Next `Metadata` both collections emit for a post URL. */
export function articleMetadata(metadata: PostMetadata, section: Section, slug: string): Metadata {
  const canonical = `${baseUrl}/${section}/${slug}`;
  // The browser tab carries the conventional prefix so a back-button history
  // distinguishes `fix(weather): ...` from `refactor(arch): ...` at a glance,
  // while the visible heading stays the plain title.
  const title = `${commitPrefix(metadata.type, metadata.scope)}${metadata.title}`;

  return {
    title,
    description: metadata.summary,
    alternates: { canonical },
    openGraph: {
      title,
      description: metadata.summary,
      type: 'article',
      publishedTime: metadata.publishedAt,
      url: canonical,
      images: [
        {
          url: `${baseUrl}/opengraph-image.jpg`,
          width: 1200,
          height: 630,
          alt: metadata.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: metadata.summary,
      images: [`${baseUrl}/opengraph-image.jpg`],
    },
  };
}
