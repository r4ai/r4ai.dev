/**
 * Safe rendering support for oEmbed `video` / `rich` responses.
 *
 * Provider HTML is never inserted into the page. Instead, the `src` of the
 * provider's `<iframe>` is extracted and only accepted when it points to an
 * allowlisted embed endpoint over HTTPS. The site then renders its own
 * `<iframe>` with fixed, sandboxed attributes.
 */

export type OEmbedIframeLayout =
  /** Keep the provider's width/height ratio (players, slides). */
  | "aspect-ratio"
  /** Full width with the provider's fixed height (audio widgets). */
  | "fixed-height"

export type OEmbedIframe = {
  src: string
  title: string | undefined
  width: number | undefined
  height: number | undefined
  layout: OEmbedIframeLayout
}

type AllowedProvider = {
  hosts: readonly string[]
  pathPrefix: string
  layout: OEmbedIframeLayout
}

export const allowedOEmbedProviders: readonly AllowedProvider[] = [
  {
    hosts: ["www.youtube.com", "www.youtube-nocookie.com"],
    pathPrefix: "/embed/",
    layout: "aspect-ratio",
  },
  {
    hosts: ["player.vimeo.com"],
    pathPrefix: "/video/",
    layout: "aspect-ratio",
  },
  {
    hosts: ["speakerdeck.com"],
    pathPrefix: "/player/",
    layout: "aspect-ratio",
  },
  {
    hosts: ["www.slideshare.net"],
    pathPrefix: "/slideshow/embed_code/",
    layout: "aspect-ratio",
  },
  {
    hosts: ["open.spotify.com"],
    pathPrefix: "/embed/",
    layout: "fixed-height",
  },
  {
    hosts: ["w.soundcloud.com"],
    pathPrefix: "/player/",
    layout: "fixed-height",
  },
]

const decodeHtmlAttribute = (value: string) =>
  value
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")

const getAttribute = (tag: string, name: string) => {
  const match = new RegExp(
    `\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'=<>\`]+))`,
    "i"
  ).exec(tag)
  if (!match) return undefined
  return decodeHtmlAttribute(match[1] ?? match[2] ?? match[3] ?? "")
}

const toPositiveNumber = (value: unknown) => {
  const number = typeof value === "string" ? Number(value) : value
  return typeof number === "number" && Number.isFinite(number) && number > 0
    ? number
    : undefined
}

/**
 * Returns the allowlisted embed URL for `src`, or `undefined` when the URL is
 * not an HTTPS URL on a known provider's embed endpoint.
 */
export const resolveAllowedEmbedUrl = (
  src: string
): { url: URL; layout: OEmbedIframeLayout } | undefined => {
  let url: URL
  try {
    url = new URL(src)
  } catch {
    return undefined
  }
  if (url.protocol !== "https:" || url.username || url.password || url.port) {
    return undefined
  }
  const provider = allowedOEmbedProviders.find(
    (provider) =>
      provider.hosts.includes(url.hostname) &&
      url.pathname.startsWith(provider.pathPrefix)
  )
  if (!provider) return undefined
  return { url, layout: provider.layout }
}

const parseOEmbed = (oEmbedJson: string) => {
  try {
    const oEmbed: unknown = JSON.parse(oEmbedJson)
    if (typeof oEmbed !== "object" || oEmbed === null) return undefined
    return oEmbed as Record<string, unknown>
  } catch {
    return undefined
  }
}

const findIframeTag = (html: unknown) =>
  typeof html === "string" ? /<iframe\b[^>]*>/i.exec(html)?.[0] : undefined

const pickNumber = (tag: string, name: string, value: unknown) =>
  toPositiveNumber(value) ?? toPositiveNumber(getAttribute(tag, name))

/**
 * Extracts a safe iframe description from a serialized oEmbed response.
 * Returns `undefined` when the response has no allowlisted iframe.
 */
export const resolveOEmbedIframe = (
  oEmbedJson: string
): OEmbedIframe | undefined => {
  const oEmbed = parseOEmbed(oEmbedJson)
  const iframeTag = findIframeTag(oEmbed?.html)
  if (!oEmbed || !iframeTag) return undefined

  const allowed = resolveAllowedEmbedUrl(getAttribute(iframeTag, "src") ?? "")
  if (!allowed) return undefined

  const title = getAttribute(iframeTag, "title") || oEmbed.title
  return {
    src: allowed.url.href,
    title: typeof title === "string" ? title : undefined,
    width: pickNumber(iframeTag, "width", oEmbed.width),
    height: pickNumber(iframeTag, "height", oEmbed.height),
    layout: allowed.layout,
  }
}
