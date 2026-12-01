import { SectionIndex } from '@/components/section-index';
import { sectionIndexMetadata } from '@/components/article';
import { getDevlogListItems } from '@/app/devlog/utils';
import type { Metadata } from 'next';

const TITLE = 'Devlog';
const DESCRIPTION = 'A running record of building aincrad, one entry at a time.';

export const metadata: Metadata = sectionIndexMetadata({
  section: 'devlog',
  title: TITLE,
  description: DESCRIPTION,
  imageAlt: 'Neal367 Devlog',
});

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
