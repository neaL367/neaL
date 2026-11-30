import React from 'react';
import { Link } from '@/components/link';
import { PostList, PostItem, PostTitle, PostDate } from '@/components/posts';
import { baseUrl } from '@/app/sitemap';
import { getDevlogListItems } from '@/app/devlog/utils';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Devlog',
  description: 'A running record of building Aincrad, one entry at a time.',
  openGraph: {
    title: 'Devlog | Neal367',
    description: 'A running record of building Aincrad, one entry at a time.',
    url: `${baseUrl}/devlog`,
    siteName: 'Neal367',
    locale: 'en_US',
    type: 'website',
    images: [
      {
        url: `${baseUrl}/opengraph-image.jpg`,
        width: 1200,
        height: 630,
        alt: 'Neal367 Devlog',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Devlog | Neal367',
    description: 'A running record of building Aincrad, one entry at a time.',
    creator: '@NL367',
    images: [`${baseUrl}/opengraph-image.jpg`],
  },
};

export default function DevlogPage() {
  return (
    <section>
      <div className="mb-10">
        <div className="mb-4">
          <Link
            href="/"
            style={
              {
                viewTransitionName: 'author-name',
                display: 'inline-block',
                width: 'fit-content',
              } as React.CSSProperties
            }
            className="text-xs font-medium uppercase tracking-wider text-zinc-400 hover:text-zinc-900 dark:text-zinc-500 dark:hover:text-zinc-100 transition-colors"
          >
            Neal367
          </Link>
        </div>
        <h1
          data-testid="devlog-shell-marker"
          className="font-medium text-2xl tracking-normal mb-3 text-zinc-900 dark:text-zinc-100"
          style={
            {
              viewTransitionName: 'devlog-title',
              width: 'fit-content',
            } as React.CSSProperties
          }
        >
          Devlog
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Building <em>Aincrad</em>, an isometric open-world game with a medieval setting. Notes
          from the work, in order.
        </p>
        <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-500">
          <Link href="/writing" className="underline-offset-4 hover:underline">
            Essays and other writing
          </Link>
        </p>
      </div>

      <DevlogCollection />
    </section>
  );
}

function DevlogCollection() {
  const entries = getDevlogListItems();

  if (entries.length === 0) {
    return (
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        Nothing published yet. The first entry is being written.
      </p>
    );
  }

  return (
    <PostList>
      {entries.map((entry) => (
        <PostItem key={entry.slug} post={entry}>
          <PostTitle />
          <PostDate />
        </PostItem>
      ))}
    </PostList>
  );
}
