import { renderMermaidSVG, type RenderOptions } from "beautiful-mermaid"
import type { Code, Parent, Root } from "mdast"
import type { Plugin } from "unified"
import { visit } from "unist-util-visit"

import {
  prefixSvgIds,
  replaceWithDiagram,
  svgToHast,
} from "../diagram/index.ts"

export type RemarkMermaidOptions = Omit<RenderOptions, "font">

const mix = (percent: number) =>
  `color-mix(in srgb, hsl(var(--foreground)) ${percent}%, hsl(var(--background)))`

const defaultOptions: RemarkMermaidOptions = {
  // Colors are CSS custom properties, so the diagram follows the site's
  // light / dark switch without re-rendering.
  bg: "hsl(var(--background))",
  fg: "hsl(var(--foreground))",
  // beautiful-mermaid reads these as `var(--accent, …)` etc. The site defines
  // --accent / --muted / --border as bare HSL triplets, which would cascade
  // into the SVG as invalid colors, so set every one of them explicitly
  // (mirroring beautiful-mermaid's own color-mix() defaults).
  line: mix(50),
  accent: mix(85),
  muted: "hsl(var(--muted-foreground))",
  surface: mix(3),
  border: mix(20),
  transparent: true,
}

/**
 * beautiful-mermaid pulls Inter from Google Fonts and pins it on `<text>`.
 * Drop both so the diagram uses the page's own font and makes no request.
 */
const stripFontRules = (svg: string) =>
  svg
    .replace(/^\s*@import url\([^)]*\);?\s*$/gm, "")
    .replace(/^\s*text\s*\{\s*font-family:[^}]*\}\s*$/m, "")

/**
 * Renders ```mermaid code blocks to inline SVG at build time with
 * beautiful-mermaid (pure TypeScript, no browser). Diagrams it cannot
 * render stay as code blocks, with a warning.
 */
export const remarkMermaid: Plugin<[RemarkMermaidOptions?], Root> = (
  options
) => {
  const renderOptions = { ...defaultOptions, ...options }
  return (tree, file) => {
    let count = 0
    visit(tree, "code", (node: Code, _index, parent: Parent | undefined) => {
      if (node.lang !== "mermaid" || !parent) return
      try {
        const svg = svgToHast(
          stripFontRules(renderMermaidSVG(node.value, renderOptions))
        )
        prefixSvgIds(svg, `mermaid-${count++}`)
        replaceWithDiagram(parent, node, svg, "mermaid")
      } catch (error) {
        file.message(
          `Failed to render mermaid diagram, keeping the code block: ${String(error instanceof Error ? error.message : error)}`,
          { place: node.position, source: "remark-mermaid" }
        )
      }
    })
  }
}
