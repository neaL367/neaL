import { SectionIndex } from '@/components/section-index';
import { baseUrl } from '@/app/sitemap';
import { getDevlogListItems } from '@/app/devlog/utils';
import type { Metadata } from 'next';

const TITLE = 'Devlog';
const DESCRIPTION = 'A running record of building aincrad, one entry at a time.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    title: `${TITLE} | Neal367`,
    description: DESCRIPTION,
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
    title: `${TITLE} | Neal367`,
    description: DESCRIPTION,
    creator: '@NL367',
    images: [`${baseUrl}/opengraph-image.jpg`],
  },
};

export default function DevlogPage() {
  return (
    <SectionIndex
      section="devlog"
      title={TITLE}
      description={
        <>
          Building <em>aincrad</em>, an isometric open-world game with a medieval setting. Notes
          from the work, in order.
        </>
      }
      testId="devlog-shell-marker"
      transitionName="devlog-title"
      posts={getDevlogListItems()}
      emptyMessage="Nothing published yet. The first entry is being written."
      crossLink={{ href: '/writing', label: 'Essays and other writing' }}
    />
  );
}
