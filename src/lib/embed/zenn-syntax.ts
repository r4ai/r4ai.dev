/**
 * Zenn's `@[service](argument)` embed syntax, for compatibility with
 * articles written for Zenn. Each form is rewritten to the equivalent page
 * URL so that it is handled exactly like a bare URL on its own line.
 *
 * @see https://zenn.dev/zenn/articles/markdown-guide#コンテンツの埋め込み
 */

const URL_SERVICES = new Set([
  "card",
  "tweet",
  "youtube",
  "gist",
  "codepen",
  "docswell",
  "jsfiddle",
  "codesandbox",
  "stackblitz",
  "figma",
  "blueprintue",
  "slideshare",
  "speakerdeck",
])

const isAbsoluteHttpUrl = (value: string) => /^https?:\/\//i.test(value)

/** Services that historically took an ID instead of a URL. */
const ID_SERVICES: Record<string, (id: string, query: string) => string> = {
  youtube: (id, query) =>
    `https://www.youtube.com/watch?v=${id}${query ? `&${query}` : ""}`,
  speakerdeck: (id, query) =>
    `https://speakerdeck.com/player/${id}${query ? `?${query}` : ""}`,
  slideshare: (id) =>
    `https://www.slideshare.net/slideshow/embed_code/key/${id}`,
}

/**
 * Converts a Zenn embed (`service`, `argument`) to a page URL, or returns
 * `undefined` when the service is unknown or the argument is invalid.
 */
export const zennEmbedToUrl = (service: string, argument: string) => {
  const name = service.toLowerCase()
  if (!URL_SERVICES.has(name)) return undefined
  if (isAbsoluteHttpUrl(argument)) return argument

  const [id = "", query = ""] = argument.split("?")
  const toUrl = ID_SERVICES[name]
  return toUrl && /^[\w-]+$/.test(id) ? toUrl(id, query) : undefined
}
