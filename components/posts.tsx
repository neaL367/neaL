'use client';

import React from 'react';
import { Link } from '@/components/link';

// Simplified type for what a post item needs
type PostDisplayData =
  | {
      slug: string;
      title: string;
      formattedDate: string;
    }
  | {
      slug: string;
      metadata: {
        title: string;
        formattedDate: string;
      };
    };

const PostContext = React.createContext<PostDisplayData | null>(null);

function usePost() {
  const context = React.use(PostContext);
  if (!context) {
    throw new Error('Post subcomponents must be used within a Post.Item');
  }

  // Normalize the data
  if ('metadata' in context) {
    return {
      slug: context.slug,
      title: context.metadata.title,
      formattedDate: context.metadata.formattedDate,
    };
  }

  return context;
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

/** The route segments that own a list of posts. */
export type PostSection = 'writing' | 'devlog';

/**
 * Build a post URL as a template literal type.
 *
 * `typedRoutes` validates hrefs against generated per-route types, and a plain
 * interpolated string widens to `string` and fails that check. Writing the
 * result as a template literal type keeps it assignable without a cast.
 */
function postHref(section: PostSection, slug: string) {
  return `/${section}/${slug}` as `/${PostSection}/${string}`;
}

export function PostItem({
  post,
  children,
  section = 'writing',
  className = 'w-full flex items-baseline justify-between py-1 group',
}: {
  post: PostDisplayData;
  children: React.ReactNode;
  /** Route segment the post lives under, so the link targets the right list. */
  section?: PostSection;
  className?: string;
}) {
  return (
    <PostContext.Provider value={post}>
      <Link href={postHref(section, post.slug)} data-testid="post-link" className="post-link block w-full">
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

/**
 * Providing a default implementation while keeping compound components available
 */
export function Posts({ posts }: { posts: PostDisplayData[] }) {
  return (
    <PostList>
      {posts.map((post) => (
        <PostItem key={post.slug} post={post}>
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
