import React from 'react';
import { Link } from '@/components/link';
import { PostList, PostItem, PostTitle, PostDate, type PostSection } from '@/components/posts';
import type { PostListItem } from '@/lib/post-collection';

/**
 * The index page shared by `/writing` and `/devlog`.
 *
 * Both pages are the same three things — an author link, a titled blurb, and a
 * list of posts — so the layout lives here once. Before this, the two files
 * were near-copies that would drift on the first edit to either.
 */

export type SectionProps = {
  title: string;
  description: React.ReactNode;
  /** `data-testid` on the `<h1>`, and the view-transition name for its title. */
  testId: string;
  /** Name shared with the post page so the transition matches between them. */
  transitionName: string;
  posts: PostListItem[];
  /** Empty-state copy, shown before the first entry exists. */
  emptyMessage: string;
  /** Optional link to the sibling section. */
  crossLink?: { href: `/${PostSection}`; label: string };
  /** The route segment, used to build each post's link. */
  section: PostSection;
};

export function SectionIndex({
  title,
  description,
  testId,
  transitionName,
  posts,
  emptyMessage,
  crossLink,
  section,
}: SectionProps) {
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
          data-testid={testId}
          className="font-medium text-2xl tracking-normal mb-3 text-zinc-900 dark:text-zinc-100"
          style={
            {
              viewTransitionName: transitionName,
              width: 'fit-content',
            } as React.CSSProperties
          }
        >
          {title}
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">{description}</p>
        {crossLink && (
          <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-500">
            <Link href={crossLink.href} className="underline-offset-4 hover:underline">
              {crossLink.label}
            </Link>
          </p>
        )}
      </div>

      {posts.length === 0 ? (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">{emptyMessage}</p>
      ) : (
        <PostList>
          {posts.map((post) => (
            <PostItem key={post.slug} post={post} section={section}>
              <PostTitle />
              <PostDate />
            </PostItem>
          ))}
        </PostList>
      )}
    </section>
  );
}
