import { SectionIndex } from '@/components/section-index';
import { baseUrl } from '@/app/sitemap';
import { getPostListItems } from '@/app/writing/utils';
import type { Metadata } from 'next';

const TITLE = 'Writing';
const DESCRIPTION = 'A collection of my essays and reflections on various topics.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    title: `${TITLE} | Neal367`,
    description: DESCRIPTION,
    url: `${baseUrl}/writing`,
    siteName: 'Neal367',
    locale: 'en_US',
    type: 'website',
    images: [
      {
        url: `${baseUrl}/opengraph-image.jpg`,
        width: 1200,
        height: 630,
        alt: 'Neal367 Writing Page',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${TITLE} | Neal367`,
    description: DESCRIPTION,
    creator: '@NL367',
    images: [`${baseUrl}/opengraph-image.jpg`],
  },
};

export default function WritingPage() {
  return (
    <SectionIndex
      section="writing"
      title={TITLE}
      description={DESCRIPTION}
      testId="writing-shell-marker"
      transitionName="writing-title"
      posts={getPostListItems()}
      emptyMessage="No published posts yet."
      crossLink={{ href: '/devlog', label: 'Building something? The devlog tracks that separately.' }}
    />
  );
}
