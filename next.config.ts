import type { NextConfig } from 'next';
import createMDX from '@next/mdx';

const isDev = process.env.NODE_ENV === 'development';

const cspHeader = `
  default-src 'self';
  script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''};
  style-src 'self' 'unsafe-inline';
  img-src 'self' blob: data: https://media-rockstargames-com.akamaized.net https://*.rockstargames.com https://www.rockstargames.com https://*.akamaized.net;
  font-src 'self';
  object-src 'none';
  base-uri 'self';
  form-action 'self';
  frame-ancestors 'none';
  upgrade-insecure-requests;
`
  .replace(/\s+/g, ' ')
  .trim();

const nextConfig = {
  pageExtensions: ['ts', 'tsx', 'mdx'],
  reactStrictMode: true,
  cacheComponents: true,
  partialPrefetching: true,
  typedRoutes: true,
  experimental: {
    // `mdxType: 'gfm'` turns on the Rust compiler's GFM constructs, which is
    // where table support lives. Without it a pipe table renders as literal
    // text: `remark-gfm` is a plugin for the JS compiler and has no effect
    // here, and this compiler does not take JavaScript plugins at all.
    mdxRs: { mdxType: 'gfm' },
    inlineCss: true,
    serverComponentsHmrCache: true,
    exposeTestingApiInProductionBuild: process.env.EXPOSE_TESTING_API === '1',
  },
  logging: {
    fetches: {
      fullUrl: isDev,
    },
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: cspHeader,
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          {
            key: 'Cross-Origin-Opener-Policy',
            value: 'same-origin',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
        ],
      },
    ];
  },
} satisfies NextConfig;

const withMDX = createMDX({
  extension: /\.mdx?$/,
});

export default withMDX(nextConfig);
