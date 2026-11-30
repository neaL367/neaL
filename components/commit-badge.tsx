import type { CommitScope, CommitType } from '@/lib/commit';

/**
 * The type badge on a devlog entry.
 *
 * Colours follow the palette conventional-commit tooling has settled on, so a
 * reader who knows the convention recognises `fix` as red before reading the
 * word. Every pair is chosen for both themes: the light value carries contrast
 * on white, the dark value on near-black.
 */

const STYLES: Record<CommitType, string> = {
  feat: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-400/10 dark:text-emerald-300 dark:ring-emerald-400/25',
  fix: 'bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-400/10 dark:text-rose-300 dark:ring-rose-400/25',
  refactor:
    'bg-violet-50 text-violet-700 ring-violet-600/20 dark:bg-violet-400/10 dark:text-violet-300 dark:ring-violet-400/25',
  perf: 'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-400/10 dark:text-amber-300 dark:ring-amber-400/25',
  docs: 'bg-sky-50 text-sky-700 ring-sky-600/20 dark:bg-sky-400/10 dark:text-sky-300 dark:ring-sky-400/25',
  chore: 'bg-zinc-100 text-zinc-600 ring-zinc-500/20 dark:bg-zinc-400/10 dark:text-zinc-300 dark:ring-zinc-400/25',
};

/**
 * Renders `type(scope)` as one unit, or nothing when a post has no type.
 *
 * Deliberately not a button or a link: the badge is a label, and making it
 * interactive would promise a filter that does not exist yet.
 */
export function CommitBadge({
  type,
  scope,
  className = '',
}: {
  type?: string;
  scope?: CommitScope | string;
  className?: string;
}) {
  if (!type || !(type in STYLES)) return null;

  return (
    <span
      className={`inline-flex shrink-0 items-center rounded px-1.5 py-0.5 font-mono text-[11px] font-medium leading-none ring-1 ring-inset ${
        STYLES[type as CommitType]
      } ${className}`}
      data-commit-type={type}
    >
      {type}
      {scope ? (
        <span className="opacity-60">({scope})</span>
      ) : null}
    </span>
  );
}

/**
 * The full `type(scope): ` prefix, for places that want it inline as text
 * rather than as a badge — the document title, for instance.
 */
export function commitPrefix(type?: string, scope?: string): string {
  if (!type) return '';
  return scope ? `${type}(${scope}): ` : `${type}: `;
}
