const DARK_MEDIA =
  /@media\s+screen\s+and\s+\(prefers-color-scheme:\s*dark\)\s*\{/g

const prefixSelectors = (rules: string, scope: string) =>
  rules.replace(
    /([^{}]+)\{([^{}]*)\}/g,
    (_, selectors: string, body: string) =>
      `${selectors
        .split(",")
        .map((selector) => `${scope} ${selector.trim()}`)
        .join(",")}{${body}}`
  )

/** Index just past the `}` that closes a block whose body starts at `from`. */
const findBlockEnd = (css: string, from: number): number | undefined => {
  let depth = 1
  for (let i = from; i < css.length; i++) {
    if (css[i] === "{") depth++
    else if (css[i] === "}" && --depth === 0) return i + 1
  }
  return undefined
}

/**
 * D2 puts its dark theme in `@media (prefers-color-scheme: dark)`, which
 * follows the OS instead of the site's color-scheme toggle. Rewrite each
 * such block into rules scoped under the site's dark-mode selector.
 */
export const scopeDarkTheme = (
  svg: string,
  scope = '[data-color-scheme="dark"]'
): string => {
  let result = ""
  let cursor = 0
  for (const match of svg.matchAll(DARK_MEDIA)) {
    if (match.index < cursor) continue
    const bodyStart = match.index + match[0].length
    const end = findBlockEnd(svg, bodyStart)
    if (end === undefined) break
    result +=
      svg.slice(cursor, match.index) +
      prefixSelectors(svg.slice(bodyStart, end - 1), scope)
    cursor = end
  }
  return result + svg.slice(cursor)
}
