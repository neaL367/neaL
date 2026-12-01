/**
 * The favicon's frame rate, and the override used to find a browser's ceiling.
 *
 * There is no specified rate for animated favicons. The tab strip is browser
 * UI, so every `<link rel="icon">` swap costs a decode and a repaint there, and
 * the rate a machine sustains before dropping frames is a property of that
 * browser on that hardware — not something a page can measure or set.
 *
 * So the default sits inside the 10-15fps band reporting converges on, and
 * `?favicon-fps=<n>` exists to find the real number on the machine in front of
 * you. It is read once at mount; a page reload applies it.
 */

/** The shipped rate: inside the sustainable band, with a ~2 degree step. */
export const DEFAULT_FPS = 12;

/** Below 1 there is no animation; above 60 outruns any display. */
export const MIN_FPS = 1;
export const MAX_FPS = 60;

/** The query parameter that overrides the rate, for local measurement. */
export const FPS_PARAM = 'favicon-fps';

/**
 * Resolve the frame rate from a query string.
 *
 * Unparseable, missing, or out-of-range values fall back rather than throw:
 * this runs during mount, and a stray parameter should never take the favicon
 * out. Out-of-range numbers are clamped instead of discarded, so `?favicon-fps=0`
 * still tells you something (it pins to the slowest rate rather than silently
 * behaving like no override at all).
 *
 * @param search `window.location.search`, or a value of the same shape.
 */
export function resolveFps(search: string | null | undefined): number {
  if (!search) return DEFAULT_FPS;

  let raw: string | null;
  try {
    raw = new URLSearchParams(search).get(FPS_PARAM);
  } catch {
    // A malformed sequence such as a lone '%' throws; there is no useful
    // override in that case.
    return DEFAULT_FPS;
  }

  if (raw === null || raw.trim() === '') return DEFAULT_FPS;

  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed === 0) return DEFAULT_FPS;

  return Math.min(MAX_FPS, Math.max(MIN_FPS, parsed));
}
