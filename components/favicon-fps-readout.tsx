'use client';

import { useSyncExternalStore } from 'react';
import { FPS_PARAM, resolveFps } from '@/lib/favicon-fps';

/**
 * A quiet on-screen readout of the favicon's frame rate.
 *
 * Renders nothing unless `?favicon-fps=` is present, so it costs a boot page
 * nothing. When the override is in use it confirms the value actually applied
 * (after parsing and clamping), which is the difference between "I passed the
 * parameter" and "the browser is now animating at that rate".
 *
 * Read through `useSyncExternalStore` rather than state written from an effect:
 * the value comes from outside React and never changes without a reload, and
 * the server snapshot returns `null` so hydration cannot mismatch. Same shape
 * as the mount check in `rockstar-link.tsx`.
 *
 * Deliberately a fixed-position marker rather than part of the layout: a
 * measurement aid must not reflow the page it is measuring.
 */

const emptySubscribe = () => () => {};

export function FaviconFpsReadout() {
  const label = useSyncExternalStore(
    emptySubscribe,
    () => {
      const search = window.location.search;
      if (!new URLSearchParams(search).has(FPS_PARAM)) return null;
      return `${resolveFps(search)}fps`;
    },
    () => null,
  );

  if (!label) return null;

  return (
    <p
      aria-hidden="true"
      style={{
        position: 'fixed',
        right: 8,
        bottom: 8,
        zIndex: 60,
        margin: 0,
        padding: '2px 6px',
        borderRadius: 4,
        font: '11px/1.4 ui-monospace, monospace',
        color: '#a1a1aa',
        background: 'rgba(0,0,0,0.6)',
        pointerEvents: 'none',
        userSelect: 'none',
      }}
    >
      favicon {label}
    </p>
  );
}
