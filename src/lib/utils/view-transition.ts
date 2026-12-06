/**
 * Build a valid CSS `view-transition-name` from an arbitrary key (e.g. a post slug).
 *
 * `view-transition-name` must be a `<custom-ident>`, so characters other than
 * ASCII letters, digits, `-` and `_` are escaped as `_<hex code point>_`.
 * The result is deterministic, so the same key yields the same name on both
 * the old and the new page of a cross-document view transition.
 */
export const toViewTransitionName = (prefix: string, key: string): string => {
  const escaped = Array.from(key, (char) =>
    /^[a-zA-Z0-9-]$/.test(char)
      ? char
      : `_${char.codePointAt(0)!.toString(16)}_`
  ).join("")
  return `${prefix}-${escaped}`
}

export const postIconTransitionName = (slug: string) =>
  toViewTransitionName("post-icon", slug)

export const postTitleTransitionName = (slug: string) =>
  toViewTransitionName("post-title", slug)
