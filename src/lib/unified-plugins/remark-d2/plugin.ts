import { type CompileOptions, D2 } from "@d2lang/d2"
import type { Element } from "hast"
import type { Code, Parent, Root } from "mdast"
import type { Plugin } from "unified"
import { visit } from "unist-util-visit"

import {
  prefixSvgIds,
  replaceWithDiagram,
  svgToHast,
} from "../diagram/index.ts"
import { scopeDarkTheme } from "./dark-mode.ts"
import { darkPalette, lightPalette } from "./palette.ts"

export type RemarkD2Options = {
  /** D2 theme for light mode. Default: 0 (Neutral default). */
  themeID?: number
  /** D2 theme for dark mode. Default: 200 (Dark Mauve). */
  darkThemeID?: number
  /** Padding around the diagram in px. Default: 0. */
  pad?: number
  /** Layout engine. Default: "dagre". */
  layout?: "dagre" | "elk"
}

type NodeWorker = { ref(): void; unref(): void }

/**
 * One D2 instance (WASM in a worker thread) for the whole build: start-up
 * costs ~150 ms, every later diagram a few ms. It is created on the first
 * d2 block, so pages without one never load the WASM. The worker is
 * unref'd while idle so it never keeps the build process alive.
 */
let instance: D2 | undefined
let inFlight = 0

const worker = (d2: D2): NodeWorker | undefined => {
  const candidate = (d2 as unknown as { worker?: Partial<NodeWorker> }).worker
  return typeof candidate?.ref === "function" &&
    typeof candidate.unref === "function"
    ? (candidate as NodeWorker)
    : undefined
}

const withD2 = async <T>(task: (d2: D2) => Promise<T>): Promise<T> => {
  instance ??= new D2()
  const d2 = instance
  inFlight++
  // Re-ref before the first await: an idle (unref'd) worker would otherwise
  // let the event loop exit while this render is still pending. (A freshly
  // created worker is ref'd already.)
  worker(d2)?.ref()
  try {
    return await task(d2)
  } finally {
    inFlight--
    if (inFlight === 0) worker(d2)?.unref()
  }
}

const metaHandlers: Record<
  string,
  (options: CompileOptions, value: string | undefined) => void
> = {
  sketch: (options, value) => {
    if (value === undefined) options.sketch = true
  },
  layout: (options, value) => {
    if (value === "dagre" || value === "elk") options.layout = value
  },
  pad: (options, value) => {
    if (value && /^\d+$/.test(value)) options.pad = Number(value)
  },
}

/**
 * Reads `sketch`, `layout=elk|dagre` and `pad=N` from the code fence meta,
 * ignoring anything inside quoted values like `title="…"`.
 */
const parseMeta = (meta: string | null | undefined): CompileOptions => {
  const options: CompileOptions = {}
  // Drop quoted values such as title="A sketch" first, so words inside a
  // caption are never read as rendering options.
  const tokens = meta?.replace(/\w+="[^"]*"/g, " ").split(/\s+/) ?? []
  for (const token of tokens) {
    const [key = "", value] = token.split("=", 2)
    metaHandlers[key]?.(options, value)
  }
  return options
}

/** The full-size rect D2 paints behind the diagram (theme color N7). */
const BACKGROUND_RECT = /<rect\b[^>]*class=" fill-N7" stroke-width="0"\s*\/>/

const render = async (code: Code, options: Required<RemarkD2Options>) =>
  withD2(async (d2) => {
    const meta = parseMeta(code.meta)
    const { diagram, renderOptions } = await d2.compile(code.value, {
      layout: options.layout,
      ...meta,
    })
    const svg = await d2.render(diagram, {
      ...renderOptions,
      themeID: options.themeID,
      darkThemeID: options.darkThemeID,
      // Recolor D2's themes with the site's zinc palette, so D2 and Mermaid
      // diagrams look alike and match the rest of the site.
      themeOverrides: lightPalette,
      darkThemeOverrides: darkPalette,
      pad: meta.pad ?? options.pad,
      center: true,
      noXMLTag: true,
    })
    // Transparent background, so the diagram sits on the page's own color.
    return scopeDarkTheme(svg.replace(BACKGROUND_RECT, ""))
  })

/**
 * D2's outer `<svg>` only has a viewBox, so CSS would stretch a small
 * diagram to the full column width. Give it the intrinsic size instead;
 * `max-width: 100%` still shrinks wide diagrams.
 */
const setIntrinsicSize = (svg: Element) => {
  if (svg.properties.width !== undefined) return
  const viewBox = svg.properties.viewBox
  const [, , width, height] = String(viewBox ?? "").split(/[\s,]+/)
  if (!width || !height) return
  svg.properties.width = width
  svg.properties.height = height
}

const formatError = (error: unknown) => {
  const message = error instanceof Error ? error.message : String(error)
  try {
    const parsed: unknown = JSON.parse(message)
    if (Array.isArray(parsed))
      return parsed
        .map((entry: { errmsg?: string }) => entry.errmsg ?? "")
        .join("; ")
  } catch {
    // not a JSON error list
  }
  return message
}

/**
 * Renders ```d2 code blocks to inline SVG at build time with the official
 * D2.js WebAssembly build (no `d2` binary, no browser). Code fence meta
 * accepts `sketch`, `layout=elk|dagre` and `pad=N`. Diagrams that fail to
 * compile stay as code blocks, with a warning.
 */
export const remarkD2: Plugin<[RemarkD2Options?], Root> = (options) => {
  const resolved: Required<RemarkD2Options> = {
    themeID: 0,
    darkThemeID: 200,
    pad: 0,
    layout: "dagre",
    ...options,
  }
  return async (tree, file) => {
    const nodes: Array<{ node: Code; parent: Parent }> = []
    visit(tree, "code", (node: Code, _index, parent: Parent | undefined) => {
      if (node.lang === "d2" && parent) nodes.push({ node, parent })
    })
    if (nodes.length === 0) return

    await Promise.all(
      nodes.map(async ({ node, parent }, index) => {
        try {
          const svg = svgToHast(await render(node, resolved))
          setIntrinsicSize(svg)
          prefixSvgIds(svg, `d2-${index}`)
          replaceWithDiagram(parent, node, svg, {
            kind: "d2",
            fallbackLabel: "D2 の図",
          })
        } catch (error) {
          file.message(
            `Failed to render d2 diagram, keeping the code block: ${formatError(error)}`,
            { place: node.position, source: "remark-d2" }
          )
        }
      })
    )
  }
}
