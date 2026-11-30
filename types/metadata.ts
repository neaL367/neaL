export type PostFrontmatter = {
  title: string;
  summary: string;
  publishedAt: string;
  author: string;
  /**
   * Conventional-commit type, e.g. `fix`. Devlog entries use it to say what kind
   * of work the entry describes; essays leave it empty because a commit type
   * would label every one of them identically.
   */
  type?: string;
  /** Feature folder the work touched, e.g. `weather`. Only meaningful with `type`. */
  scope?: string;
};

export type Metadata = PostFrontmatter & {
  formattedDate: string;
};

