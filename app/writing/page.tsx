import { SectionIndex } from '@/components/section-index';
import { sectionIndexMetadata } from '@/components/article';
import { getPostListItems } from '@/app/writing/utils';
import type { Metadata } from 'next';

const TITLE = 'Writing';
const DESCRIPTION = 'A collection of my essays and reflections on various topics.';

export const metadata: Metadata = sectionIndexMetadata({
  section: 'writing',
  title: TITLE,
  description: DESCRIPTION,
  imageAlt: 'Neal367 Writing Page',
});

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
