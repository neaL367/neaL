# Neal — Portfolio Site

A Next.js 16 App Router personal portfolio and blog. Two content collections
over one shared rendering pipeline: `/writing` for standalone essays, `/devlog`
for a running record of building a game.

## Tech Stack

- **Framework**: [Next.js](https://nextjs.org/) 16 (App Router, Turbopack)
- **React**: 19
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) v4, plus a hand-written
  typeset stylesheet for article typography
- **Content**: MDX via `@next/mdx`, compiled by the Rust compiler (`mdxRs`)
- **Font**: Geist Serif, via the [`geist`](https://www.npmjs.com/package/geist)
  package's `next/font` integration (not `next/font/google`)
- **Smooth Scroll**: [Lenis](https://lenis.darkroom.engineering/)
- **Package manager**: [Bun](https://bun.sh/)

### Next.js features in use

`cacheComponents`, `partialPrefetching`, `typedRoutes`, `inlineCss`,
`serverComponentsHmrCache`, and MDX-RS with GFM constructs (GFM is what gives
MDX pipe tables — `remark-gfm` has no effect on the Rust compiler).

## Getting Started

```bash
bun install
bun run dev      # http://localhost:3000
bun run build
bun run start    # serve the production build
bun run lint     # eslint
bun run lint:fix
```

`build` and `lint` are currently the only automated checks — there is no test
suite yet.

## Structure

```
app/                 routes and metadata
  writing/           essays
    posts/           MDX posts
    utils.ts         glob + queries for this collection
  devlog/            game devlog
    posts/           MDX posts
    utils.ts
  rss/route.ts       combined RSS feed
  sitemap.ts         sitemap, also exports baseUrl
  robots.ts, manifest.ts, not-found.tsx, template.tsx
components/          UI, shared by both collections
lib/
  post-collection.ts glob → entries, dates, sorting, frontmatter
  post-queries.ts    cached reads ('use cache')
  published-slugs.ts published slug sets, read by proxy.ts
  commit.ts          conventional-commit types and scopes
proxy.ts             rejects unknown/draft post slugs with a real 404
types/               shared metadata and post types
mdx-components.tsx   MDX component map
```

`/writing` and `/devlog` differ only in which folder they glob and which cache
tag they use. The list and article layouts live once in
`components/section-index.tsx` and `components/article.tsx`; each collection
registers its own literal `import.meta.glob` path and hands the entries to
`lib/post-collection.ts`.

## Writing a post

Add an `.mdx` file under `app/writing/posts/` or `app/devlog/posts/`. The
filename becomes the URL slug.

```mdx
export const metadata = {
  title: 'Praxis at TQM',
  publishedAt: '2026-04-24',
  summary: 'One line, used in the list, the feed, and the meta description.',
  author: 'Neal367',
};

Body starts here.
```

- **Drafts**: an empty `publishedAt` (`''`) compiles the post but keeps it out
  of every list, the sitemap, the feed, and the router — `proxy.ts` returns a
  real 404 for it.
- **Dates** are parsed as UTC regardless of the build machine's timezone.
- **Devlog badges**: `type` and `scope` render a conventional-commit badge
  (`fix(weather)`). Values come from `lib/commit.ts`; an unrecognised `type` is
  dropped at parse time rather than rendering silently unstyled.

## Notes

- **Unknown post slugs return 404 from `proxy.ts`, not the page.** With Cache
  Components the prerendered shell commits a `200` before the page's
  `notFound()` can run, so rejection has to happen before streaming starts.
  Repeat visits looked correct even when first visits did not, which is what
  made this easy to miss.
- **View transitions** are used for the shared titles between list and article
  (`app/template.tsx`, plus `viewTransitionName` on the headings).
- **The favicon is animated** by swapping a `<link rel="icon">` href for a PNG
  data URL each frame (`components/favicon-cube.tsx`), sharing the isometric
  cube renderer with the home page.
  The default rate is 12fps because the tab strip is browser UI, not a page
  surface: each swap costs a decode and repaint there, and the sustainable rate
  is a property of the browser and machine rather than of this code. To find
  the real number on a given machine, pass `?favicon-fps=<n>` — the applied
  value is shown bottom-right, so you can raise it until the tab visibly
  stutters. The page-side loop keeps up well past 60fps, so what you are
  measuring is the browser, not us.
