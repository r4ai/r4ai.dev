/**
 * Direct oEmbed endpoints for well-known providers.
 *
 * Without these, oEmbed discovery fetches and scrapes the provider's HTML
 * page, which some providers (e.g. YouTube) rate-limit with HTTP 429,
 * leaving the embed as a plain link. Calling the JSON endpoint directly is
 * cheaper and far more reliable.
 */
import { resolveOEmbedIframe } from "./oembed.ts"
import type { IframeEmbed } from "./types.ts"

type OEmbedProvider = {
  match: (url: URL) => boolean
  response: (url: URL, signal?: AbortSignal) => Promise<Response>
}

const toDimension = (value: unknown) => {
  const number = typeof value === "string" ? Number(value) : value
  return typeof number === "number" && Number.isFinite(number) ? number : null
}

/**
 * Coerces common spec deviations so the response passes remark-embed's
 * strict schema: Speaker Deck sends `version` as a number (`1.0`) and
 * SoundCloud sends `width` as a string (`"100%"`).
 */
export const normalizeOEmbedResponse = (data: unknown) => {
  if (typeof data !== "object" || data === null) return data
  const record = data as Record<string, unknown>
  return {
    ...record,
    version: String(record.version ?? "1.0"),
    ...("width" in record && { width: toDimension(record.width) }),
    ...("height" in record && { height: toDimension(record.height) }),
  }
}

const endpoint = (base: string) => async (url: URL, signal?: AbortSignal) => {
  const response = await fetch(
    `${base}?${new URLSearchParams({ format: "json", url: url.href })}`,
    { signal }
  )
  if (!response.ok) return response
  try {
    return Response.json(normalizeOEmbedResponse(await response.json()))
  } catch {
    // Some providers answer automated clients with an HTML bot check.
    return new Response(null, { status: 502 })
  }
}

const hostIs =
  (...hosts: string[]) =>
  (url: URL) =>
    hosts.includes(url.hostname)

export const oEmbedProviders = {
  youtube: {
    match: hostIs(
      "www.youtube.com",
      "youtube.com",
      "m.youtube.com",
      "youtu.be"
    ),
    response: endpoint("https://www.youtube.com/oembed"),
  },
  vimeo: {
    match: hostIs("vimeo.com", "www.vimeo.com"),
    response: endpoint("https://vimeo.com/api/oembed.json"),
  },
  spotify: {
    match: hostIs("open.spotify.com"),
    response: endpoint("https://open.spotify.com/oembed"),
  },
  speakerdeck: {
    match: hostIs("speakerdeck.com"),
    response: endpoint("https://speakerdeck.com/oembed.json"),
  },
  soundcloud: {
    match: hostIs("soundcloud.com", "www.soundcloud.com", "on.soundcloud.com"),
    response: endpoint("https://soundcloud.com/oembed"),
  },
  slideshare: {
    match: hostIs("www.slideshare.net", "slideshare.net"),
    response: endpoint("https://www.slideshare.net/api/oembed/2"),
  },
  docswell: {
    match: hostIs("www.docswell.com", "docswell.com"),
    response: endpoint("https://www.docswell.com/service/oembed"),
  },
} satisfies Record<string, OEmbedProvider>

/**
 * Fetches the oEmbed response for `url` from a known provider and resolves
 * it to an allowlisted iframe. Returns `undefined` when no provider matches
 * or the response has no allowlisted iframe.
 */
export const fetchOEmbedIframe = async (
  url: URL,
  signal?: AbortSignal
): Promise<IframeEmbed | undefined> => {
  const provider = Object.values(oEmbedProviders).find((provider) =>
    provider.match(url)
  )
  if (!provider) return undefined
  const response = await provider.response(url, signal)
  if (!response.ok) return undefined
  return resolveOEmbedIframe(await response.json())
}
