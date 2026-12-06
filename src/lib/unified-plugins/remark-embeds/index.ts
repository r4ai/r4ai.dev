/**
 * Turns a URL that stands alone on its own line into a rich embed: iframe
 * players (YouTube, CodePen, Figma, …), X (Twitter) posts and source code
 * from GitHub / Gist. URLs that no provider recognizes are left untouched,
 * so the link-card transformer that runs afterwards can handle them.
 *
 * Zenn's `@[service](argument)` syntax is accepted as well.
 */
import type { Link, Paragraph, Parent, Root, RootContent } from "mdast"
import type {} from "remark-rehype"
import type { Plugin } from "unified"
import { visit } from "unist-util-visit"

import {
  type CodeEmbed,
  fetchGistEmbed,
  fetchGitHubFileEmbed,
} from "../../embed/code-providers.ts"
import { resolveIframeEmbed } from "../../embed/iframe-providers.ts"
import { fetchOEmbedIframe } from "../../embed/oembed-providers.ts"
import { parseTweetUrl } from "../../embed/tweet.ts"
import type { IframeEmbed } from "../../embed/types.ts"
import { zennEmbedToUrl } from "../../embed/zenn-syntax.ts"

export type RemarkEmbedsOptions = {
  /** Timeout for each network request made at build time. */
  timeoutMs?: number
}

type EmbedNode = {
  type: "embed"
  data: { hName: string; hProperties: Record<string, string | number> }
  children: RootContent[]
}

const embedCache = new Map<string, Promise<EmbedNode | undefined>>()

/** Rewrites `@[service](argument)` to a bare link to the page URL. */
const linkText = (node: Paragraph["children"][number] | undefined) =>
  node?.type === "link" &&
  node.children.length === 1 &&
  node.children[0]?.type === "text"
    ? node.children[0].value
    : undefined

const startsWithAtMark = (paragraph: Paragraph) => {
  const [marker] = paragraph.children
  return (
    paragraph.children.length === 2 &&
    marker?.type === "text" &&
    marker.value === "@"
  )
}

const normalizeZennSyntax = (paragraph: Paragraph) => {
  const [, link] = paragraph.children
  const service = linkText(link)
  if (!startsWithAtMark(paragraph) || service == null || link?.type !== "link")
    return
  const url = zennEmbedToUrl(service, link.url)
  if (!url) return
  const normalized: Link = {
    type: "link",
    url,
    children: [{ type: "text", value: url }],
    position: link.position,
  }
  paragraph.children = [normalized]
}

/** Returns the link when the paragraph consists of a single bare URL. */
const soleBareLink = (paragraph: Paragraph) => {
  const [link] = paragraph.children
  const bare =
    paragraph.children.length === 1 &&
    link?.type === "link" &&
    linkText(link) === link.url
  return bare ? link : undefined
}

const toProperties = (record: Record<string, unknown>) =>
  Object.fromEntries(
    Object.entries(record).filter(
      (entry): entry is [string, string | number] =>
        typeof entry[1] === "string" || typeof entry[1] === "number"
    )
  )

const iframeNode = (embed: IframeEmbed): EmbedNode => ({
  type: "embed",
  data: { hName: "embed-iframe", hProperties: toProperties(embed) },
  children: [],
})

const quote = (value: string) => `"${value.replace(/["\\]/g, "")}"`

const codeNode = (embed: CodeEmbed): EmbedNode => ({
  type: "embed",
  data: {
    hName: "embed-code",
    hProperties: toProperties({ ...embed, snippets: undefined }),
  },
  children: embed.snippets.map((snippet) => ({
    type: "code",
    lang: snippet.lang,
    meta: [
      // With a single file, its name is already the embed's title.
      embed.snippets.length > 1 ? `title=${quote(snippet.filename)}` : "",
      "showLineNumbers",
      snippet.startLine ? `startLine=${snippet.startLine}` : "",
    ]
      .filter(Boolean)
      .join(" "),
    value: snippet.code,
  })),
})

const resolveEmbed = async (
  url: URL,
  timeoutMs: number
): Promise<EmbedNode | undefined> => {
  const tweet = parseTweetUrl(url)
  if (tweet) {
    return {
      type: "embed",
      data: { hName: "embed-tweet", hProperties: toProperties(tweet) },
      children: [],
    }
  }

  const iframe = resolveIframeEmbed(url)
  if (iframe) return iframeNode(iframe)

  const signal = AbortSignal.timeout(timeoutMs)
  const code =
    (await fetchGitHubFileEmbed(url, { signal })) ??
    (await fetchGistEmbed(url, { signal }))
  if (code) return codeNode(code)

  const oEmbed = await fetchOEmbedIframe(url, signal)
  if (oEmbed) return iframeNode(oEmbed)

  return undefined
}

const getEmbed = (url: URL, timeoutMs: number) => {
  let embed = embedCache.get(url.href)
  if (embed) return embed
  embed = resolveEmbed(url, timeoutMs).catch((error: unknown) => {
    embedCache.delete(url.href)
    throw error
  })
  embedCache.set(url.href, embed)
  return embed
}

const parseHttpUrl = (value: string) => {
  try {
    const url = new URL(value)
    return url.protocol === "https:" || url.protocol === "http:"
      ? url
      : undefined
  } catch {
    return undefined
  }
}

export const remarkEmbeds: Plugin<[RemarkEmbedsOptions?], Root> = (
  options = {}
) => {
  const timeoutMs = options.timeoutMs ?? 10_000

  return async (tree, file) => {
    const tasks: Promise<void>[] = []

    visit(tree, "paragraph", (paragraph, _, parent) => {
      if (!parent) return
      normalizeZennSyntax(paragraph)
      const link = soleBareLink(paragraph)
      const url = link && parseHttpUrl(link.url)
      if (!url) return

      const replace = async () => {
        try {
          const embed = await getEmbed(url, timeoutMs)
          if (!embed) return
          const siblings = (parent as Parent).children
          const index = siblings.indexOf(paragraph)
          if (index !== -1) {
            siblings[index] = {
              ...embed,
              position: paragraph.position,
            } as never
          }
        } catch (error) {
          file.message(
            `Failed to embed ${url.href}; falling back to a link card. ${String(error)}`,
            paragraph.position,
            "remark-embeds"
          )
        }
      }
      tasks.push(replace())
    })

    await Promise.all(tasks)
  }
}

export default remarkEmbeds
