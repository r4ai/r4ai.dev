/**
 * Embeds whose iframe URL can be derived from the page URL alone, with no
 * network request. Each resolver returns `undefined` for URLs it does not
 * recognize.
 */
import { resolveAllowedEmbedUrl } from "./allowlist.ts"
import type { IframeEmbed } from "./types.ts"

type IframeResolver = (url: URL) => Omit<IframeEmbed, "src" | "srcDark"> & {
  src: string | undefined
  /** Builds the variant of `src` for a color theme, when supported. */
  theme?: (src: URL, theme: Theme) => void
}

type Theme = "light" | "dark"

/** A `theme` handler that sets a query parameter unless the author did. */
const themeParam =
  (url: URL, name: string, values: Record<Theme, string>) =>
  (src: URL, theme: Theme) => {
    if (!url.searchParams.has(name)) src.searchParams.set(name, values[theme])
  }

const LIGHT_DARK = { light: "light", dark: "dark" }

const SEGMENT = /^[\w-]+$/

const segments = (url: URL) => url.pathname.split("/").filter(Boolean)

const hostIs = (url: URL, ...hosts: string[]) => hosts.includes(url.hostname)

/** Parses YouTube start times such as `90`, `90s` or `1h2m3s`. */
export const parseYouTubeTime = (value: string | null) => {
  if (!value) return undefined
  if (/^\d+$/.test(value)) return Number(value)
  const match = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/.exec(value)
  if (!match || match[0] === "") return undefined
  const [, h = "0", m = "0", s = "0"] = match
  return Number(h) * 3600 + Number(m) * 60 + Number(s)
}

const youTubeVideoId = (url: URL) => {
  if (hostIs(url, "youtu.be")) return segments(url)[0]
  if (!hostIs(url, "www.youtube.com", "youtube.com", "m.youtube.com")) {
    return undefined
  }
  const [kind, id] = segments(url)
  if (kind === "watch") return url.searchParams.get("v") ?? undefined
  if (kind && ["shorts", "embed", "live"].includes(kind)) return id
  return undefined
}

const youtube: IframeResolver = (url) => {
  const id = youTubeVideoId(url)
  const valid = id != null && /^[\w-]{11}$/.test(id)
  const src = new URL(`https://www.youtube-nocookie.com/embed/${id}`)
  const start = parseYouTubeTime(
    url.searchParams.get("t") ?? url.searchParams.get("start")
  )
  if (start) src.searchParams.set("start", String(start))
  return {
    provider: "YouTube",
    src: valid ? src.href : undefined,
    aspectRatio: "16 / 9",
  }
}

const codepenSrc = (url: URL, user: string, slug: string) => {
  const src = new URL(`https://codepen.io/${user}/embed/${slug}`)
  src.searchParams.set(
    "default-tab",
    url.searchParams.get("default-tab") ?? "result"
  )
  const theme = url.searchParams.get("theme-id")
  if (theme) src.searchParams.set("theme-id", theme)
  return src.href
}

const codepen: IframeResolver = (url) => {
  const [user = "", kind = "", slug = ""] = segments(url)
  const valid =
    hostIs(url, "codepen.io") &&
    [user, slug].every((part) => SEGMENT.test(part)) &&
    ["pen", "embed", "full", "details"].includes(kind)
  return {
    provider: "CodePen",
    src: valid ? codepenSrc(url, user, slug) : undefined,
    height: 450,
    theme: themeParam(url, "theme-id", LIGHT_DARK),
  }
}

/** Splits `/{user}/{id}/embedded/{options}` into the fiddle and options. */
const splitFiddlePath = (parts: string[]) => {
  const embeddedAt = parts.indexOf("embedded")
  if (embeddedAt === -1) return { fiddle: parts, options: [] }
  return {
    fiddle: parts.slice(0, embeddedAt),
    options: parts.slice(embeddedAt + 1),
  }
}

const jsfiddle: IframeResolver = (url) => {
  const { fiddle, options } = splitFiddlePath(segments(url))
  const valid =
    hostIs(url, "jsfiddle.net") &&
    [1, 2, 3].includes(fiddle.length) &&
    fiddle.every((part) => SEGMENT.test(part))
  const path = [...fiddle, "embedded", ...options].join("/")
  return {
    provider: "JSFiddle",
    src: valid ? `https://jsfiddle.net/${path}/` : undefined,
    height: 450,
    theme: (src, theme) => {
      // https://jsfiddle.net/{fiddle}/embedded/{tabs}/{light|dark}/
      if (options.some((option) => option === "light" || option === "dark")) {
        return
      }
      const tabs = options[0] ?? "js,html,css,result"
      src.pathname = `/${[...fiddle, "embedded", tabs, theme].join("/")}/`
    },
  }
}

const codesandboxId = (parts: string[]) => {
  if (parts[0] === "embed" || parts[0] === "s") return parts[1]
  // https://codesandbox.io/p/sandbox/{name}-{id}
  if (parts[0] === "p" && parts[1] === "sandbox") {
    return parts[2]?.split("-").pop()
  }
  return undefined
}

const codesandbox: IframeResolver = (url) => {
  const id = codesandboxId(segments(url))
  const valid = hostIs(url, "codesandbox.io") && id != null && SEGMENT.test(id)
  const src = new URL(`https://codesandbox.io/embed/${id}`)
  for (const [key, value] of url.searchParams) src.searchParams.set(key, value)
  return {
    provider: "CodeSandbox",
    src: valid ? src.href : undefined,
    height: 500,
    theme: themeParam(url, "theme", LIGHT_DARK),
  }
}

const stackblitz: IframeResolver = (url) => {
  const valid =
    hostIs(url, "stackblitz.com") &&
    ["edit", "github", "fork"].includes(segments(url)[0] ?? "")
  const src = new URL(url.href)
  src.hash = ""
  src.searchParams.set("embed", "1")
  return {
    provider: "StackBlitz",
    src: valid ? src.href : undefined,
    height: 500,
    theme: themeParam(url, "theme", LIGHT_DARK),
  }
}

const figma: IframeResolver = (url) => {
  const [kind, key, ...rest] = segments(url)
  const type = kind === "file" ? "design" : kind
  const valid =
    hostIs(url, "www.figma.com", "figma.com", "embed.figma.com") &&
    ["design", "proto", "board", "slides", "deck"].includes(type ?? "") &&
    key != null &&
    /^\w+$/.test(key)
  const src = new URL(
    `https://embed.figma.com/${[type, key, ...rest.slice(0, 1)].join("/")}`
  )
  for (const [k, value] of url.searchParams) src.searchParams.set(k, value)
  src.searchParams.set("embed-host", "r4ai.dev")
  return {
    provider: "Figma",
    src: valid ? src.href : undefined,
    aspectRatio: "16 / 9",
    theme: themeParam(url, "theme", LIGHT_DARK),
  }
}

const blueprintue: IframeResolver = (url) => {
  const [kind, id] = segments(url)
  const valid =
    hostIs(url, "blueprintue.com") &&
    (kind === "render" || kind === "blueprint") &&
    id != null &&
    SEGMENT.test(id)
  return {
    provider: "blueprintUE",
    src: valid ? `https://blueprintue.com/render/${id}/` : undefined,
    aspectRatio: "16 / 9",
  }
}

const docswellPage = (url: URL, pathPage: string | undefined) => {
  const hashPage = /^#p(\d+)$/.exec(url.hash)?.[1]
  const page = hashPage ?? (pathPage && /^\d+$/.test(pathPage) ? pathPage : "")
  return page ? `#p${page}` : ""
}

const docswell: IframeResolver = (url) => {
  const parts = segments(url)
  let id: string | undefined
  let page: string | undefined
  // https://www.docswell.com/s/{user}/{id}-{slug}[/{page}]
  if (parts[0] === "s") [id, page] = [parts[2]?.split("-")[0], parts[3]]
  // https://www.docswell.com/slide/{id}/embed
  if (parts[0] === "slide" && parts[2] === "embed") id = parts[1]
  const valid =
    hostIs(url, "www.docswell.com", "docswell.com") &&
    id != null &&
    /^\w+$/.test(id)
  return {
    provider: "Docswell",
    src: valid
      ? `https://www.docswell.com/slide/${id}/embed${docswellPage(url, page)}`
      : undefined,
    aspectRatio: "620 / 349",
  }
}

const speakerdeck: IframeResolver = (url) => {
  const [kind, id] = segments(url)
  const valid =
    hostIs(url, "speakerdeck.com") &&
    kind === "player" &&
    id != null &&
    /^\w+$/.test(id)
  const src = new URL(`https://speakerdeck.com/player/${id}`)
  const slide = url.searchParams.get("slide")
  if (slide && /^\d+$/.test(slide)) src.searchParams.set("slide", slide)
  return {
    provider: "Speaker Deck",
    src: valid ? src.href : undefined,
    aspectRatio: "16 / 9",
  }
}

const slideshare: IframeResolver = (url) => {
  const parts = segments(url)
  const key = parts[3]
  const valid =
    hostIs(url, "www.slideshare.net") &&
    parts.slice(0, 3).join("/") === "slideshow/embed_code/key" &&
    key != null &&
    SEGMENT.test(key)
  return {
    provider: "SlideShare",
    src: valid
      ? `https://www.slideshare.net/slideshow/embed_code/key/${key}`
      : undefined,
    aspectRatio: "595 / 485",
  }
}

const resolvers: readonly IframeResolver[] = [
  youtube,
  codepen,
  jsfiddle,
  codesandbox,
  stackblitz,
  figma,
  blueprintue,
  docswell,
  speakerdeck,
  slideshare,
]

const themedSrc = (src: string, theme: ReturnType<IframeResolver>["theme"]) => {
  if (!theme) return { src }
  const light = new URL(src)
  const dark = new URL(src)
  theme(light, "light")
  theme(dark, "dark")
  if (light.href === dark.href) return { src }
  return { src: light.href, srcDark: dark.href }
}

/**
 * Resolves a page URL to an allowlisted iframe embed without any network
 * request, or returns `undefined` when no provider recognizes the URL.
 * Providers with a color theme get a light `src` and a dark `srcDark`.
 */
export const resolveIframeEmbed = (url: URL): IframeEmbed | undefined => {
  for (const resolve of resolvers) {
    const { src, theme, ...embed } = resolve(url)
    if (src == null) continue
    const variants = themedSrc(src, theme)
    const light = resolveAllowedEmbedUrl(variants.src)
    const dark = variants.srcDark && resolveAllowedEmbedUrl(variants.srcDark)
    if (!light) continue
    return { ...embed, src: light.href, ...(dark && { srcDark: dark.href }) }
  }
  return undefined
}
