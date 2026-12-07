/**
 * Safe rendering support for oEmbed `video` / `rich` responses.
 *
 * Provider HTML is never inserted into the page. Instead, the `src` of the
 * provider's `<iframe>` is extracted and only accepted when it points to an
 * allowlisted embed endpoint (see {@link resolveAllowedEmbedUrl}). The site
 * then renders its own `<iframe>` with fixed, sandboxed attributes.
 */
import { resolveAllowedEmbedUrl } from "./allowlist.ts"
import type { IframeEmbed } from "./types.ts"

/** Audio widgets span the full width with the provider's fixed height. */
const FIXED_HEIGHT_HOSTS = ["open.spotify.com", "w.soundcloud.com"]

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

const parseOEmbed = (oEmbed: unknown) => {
  if (typeof oEmbed === "string") {
    try {
      return parseOEmbed(JSON.parse(oEmbed))
    } catch {
      return undefined
    }
  }
  if (typeof oEmbed !== "object" || oEmbed === null) return undefined
  return oEmbed as Record<string, unknown>
}

const findIframeTag = (html: unknown) =>
  typeof html === "string" ? /<iframe\b[^>]*>/i.exec(html)?.[0] : undefined

const pickNumber = (tag: string, name: string, value: unknown) =>
  toPositiveNumber(value) ?? toPositiveNumber(getAttribute(tag, name))

/** Spotify's player has a dark theme (`theme=0`); the default is colorful. */
const darkVariant = (url: URL): Pick<IframeEmbed, "srcDark"> => {
  if (url.hostname !== "open.spotify.com" || url.searchParams.has("theme")) {
    return {}
  }
  const dark = new URL(url.href)
  dark.searchParams.set("theme", "0")
  return { srcDark: dark.href }
}

const stringOr = <T>(value: unknown, fallback: T) =>
  typeof value === "string" ? value : fallback

const sizeOf = (
  url: URL,
  iframeTag: string,
  oEmbed: Record<string, unknown>
): Pick<IframeEmbed, "aspectRatio" | "height"> => {
  const width = pickNumber(iframeTag, "width", oEmbed.width)
  const height = pickNumber(iframeTag, "height", oEmbed.height)
  if (FIXED_HEIGHT_HOSTS.includes(url.hostname))
    return { height: height ?? 152 }
  return { aspectRatio: width && height ? `${width} / ${height}` : "16 / 9" }
}

/**
 * Extracts a safe iframe embed from an oEmbed response (an object or its
 * JSON serialization). Returns `undefined` when the response has no
 * allowlisted iframe.
 */
export const resolveOEmbedIframe = (
  oEmbedInput: unknown
): IframeEmbed | undefined => {
  const oEmbed = parseOEmbed(oEmbedInput)
  const iframeTag = findIframeTag(oEmbed?.html)
  if (!oEmbed || !iframeTag) return undefined

  const url = resolveAllowedEmbedUrl(getAttribute(iframeTag, "src") ?? "")
  if (!url) return undefined

  const title = getAttribute(iframeTag, "title") || oEmbed.title
  return {
    provider: stringOr(oEmbed.provider_name, url.host),
    src: url.href,
    ...darkVariant(url),
    title: stringOr(title, undefined),
    ...sizeOf(url, iframeTag, oEmbed),
  }
}
