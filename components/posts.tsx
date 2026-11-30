'use client';

import React from 'react';
import { Link } from '@/components/link';
import { CommitBadge } from '@/components/commit-badge';
import type { PostListItem } from '@/lib/post-collection';

/**
 * The list primitives, as a compound component: `Post.List`, `Post.Item`,
 * `Post.Title`, `Post.Date`.
 *
 * The context carries one shape. It used to accept two — a bare summary or a
 * `{ metadata }` wrapper — because two callers disagreed on the format, and
 * every subcomponent had to normalize it. One shape at the boundary is cheaper
 * than a union every consumer must branch on.
 */

const PostContext = React.createContext<PostListItem | null>(null);

function usePost(): PostListItem {
  const post = React.use(PostContext);
  if (!post) {
    throw new Error('Post subcomponents must be used inside <Post.Item>');
  }
  return post;
}

/** The route segments that own a list of posts. */
export type PostSection = 'writing' | 'devlog';

function postHref(section: PostSection, slug: string) {
  // `typedRoutes` validates hrefs against generated per-route types, and a plain
  // interpolated string widens to `string`. The template literal type keeps it
  // assignable without a cast.
  return `/${section}/${slug}` as `/${PostSection}/${string}`;
}

export function PostList({
  children,
  className = 'flex flex-col mb-6',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={className}>{children}</div>;
}

export function PostItem({
  post,
  children,
  section = 'writing',
  className = 'w-full flex items-baseline justify-between py-1 group',
}: {
  post: PostListItem;
  children: React.ReactNode;
  /** Route segment the post lives under, so the link targets the right list. */
  section?: PostSection;
  className?: string;
}) {
  return (
    <PostContext.Provider value={post}>
      <Link
        href={postHref(section, post.slug)}
        data-testid="post-link"
        className="post-link block w-full"
      >
        <div className={className}>{children}</div>
      </Link>
    </PostContext.Provider>
  );
}

export function PostTitle({
  className = 'text-zinc-800 dark:text-zinc-200 group-hover:text-zinc-950 dark:group-hover:text-zinc-50 font-medium tracking-normal transition-colors leading-snug',
}: {
  className?: string;
}) {
  const post = usePost();

  return (
    <span className="flex min-w-0 items-baseline gap-2">
      <CommitBadge type={post.type} scope={post.scope} className="self-center" />
      <span
        className={className}
        style={
          {
            viewTransitionName: `post-title-${post.slug}`,
            width: 'fit-content',
          } as React.CSSProperties
        }
      >
        {post.title}
      </span>
    </span>
  );
}

export function PostDate({
  className = 'text-xs text-zinc-400 dark:text-zinc-500 tabular-nums shrink-0 ml-4 font-normal leading-snug',
}: {
  className?: string;
}) {
  const post = usePost();
  return (
    <span className={className} suppressHydrationWarning>
      {post.formattedDate}
    </span>
  );
}

export function Posts({ posts, section }: { posts: PostListItem[]; section?: PostSection }) {
  return (
    <PostList>
      {posts.map((post) => (
        <PostItem key={post.slug} post={post} section={section}>
          <PostTitle />
          <PostDate />
        </PostItem>
      ))}
    </PostList>
  );
}

export const Post = {
  List: PostList,
  Item: PostItem,
  Title: PostTitle,
  Date: PostDate,
};
