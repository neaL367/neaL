/**
 * Conventional-commit metadata for a post.
 *
 * A devlog entry is a unit of work, and `<type>(<scope>): <title>` says what
 * kind of work it was before a reader starts reading. The values are authored
 * in frontmatter rather than parsed out of the title: a title containing a
 * colon would otherwise split in the wrong place, silently.
 */

/** The subset of conventional-commit types this site actually uses. */
export const COMMIT_TYPES = ['feat', 'fix', 'refactor', 'perf', 'docs', 'chore'] as const;

export type CommitType = (typeof COMMIT_TYPES)[number];

/**
 * Scopes are the project's own feature folders, so the vocabulary stays tied to
 * something real rather than drifting into synonyms.
 */
export const COMMIT_SCOPES = [
  'arch',
  'camera',
  'weather',
  'toon',
  'grass',
  'lightning',
  'terrain',
  'water',
  'shaders',
  'tooling',
] as const;

export type CommitScope = (typeof COMMIT_SCOPES)[number];

/** Guard for frontmatter: an unknown type must not silently render unstyled. */
export function isCommitType(value: string | undefined): value is CommitType {
  return typeof value === 'string' && (COMMIT_TYPES as readonly string[]).includes(value);
}
