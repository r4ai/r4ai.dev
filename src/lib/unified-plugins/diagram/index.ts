import type { Element, ElementContent, Root as HastRoot } from "hast"
import { fromHtml } from "hast-util-from-html"
import type { Code, Data, Parent } from "mdast"
// Register remark-rehype's hName / hChildren mdast data extensions.
import type {} from "remark-rehype"
import { visit } from "unist-util-visit"

/** Parses an SVG string into a hast `<svg>` element. */
export const svgToHast = (svg: string): Element => {
  const root: HastRoot = fromHtml(svg, { fragment: true, space: "svg" })
  const element = root.children.find(
    (child): child is Element =>
      child.type === "element" && child.tagName === "svg"
  )
  if (!element) throw new Error("renderer did not return an <svg> element")
  return element
}

const escapeRegExp = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

const collectIds = (svg: Element): Set<string> => {
  const ids = new Set<string>()
  visit(svg, "element", (node) => {
    const id = node.properties.id
    if (typeof id === "string" && id !== "") ids.add(id)
  })
  return ids
}

const rewriteProperty = (
  key: string,
  value: string,
  ids: Set<string>,
  rename: (id: string) => string,
  rewrite: (value: string) => string
): string => {
  if (key === "id") return ids.has(value) ? rename(value) : value
  return value.includes("#") ? rewrite(value) : value
}

const rewriteProperties = (
  node: Element,
  ids: Set<string>,
  rename: (id: string) => string,
  rewrite: (value: string) => string
) => {
  for (const [key, value] of Object.entries(node.properties)) {
    if (typeof value === "string")
      node.properties[key] = rewriteProperty(key, value, ids, rename, rewrite)
  }
}

/**
 * Prefixes every `id` inside the SVG and rewrites the references to it
 * (`url(#id)`, `href="#id"`, and `#id` selectors in `<style>`), so several
 * diagrams on one page never resolve markers or masks to each other.
 */
export const prefixSvgIds = (svg: Element, prefix: string): void => {
  const ids = collectIds(svg)
  if (ids.size === 0) return

  const rename = (id: string) => `${prefix}-${id}`
  const pattern = new RegExp(
    `#(${[...ids]
      .sort((a, b) => b.length - a.length)
      .map(escapeRegExp)
      .join("|")})(?![\\w-])`,
    "g"
  )
  const rewrite = (value: string) =>
    value.replace(pattern, (_, id: string) => `#${rename(id)}`)

  visit(svg, (node, _index, parent) => {
    if (node.type === "text" || node.type === "raw") {
      // Only CSS can reference ids; visible labels such as "see #arrow"
      // must stay exactly as the author wrote them.
      if (parent?.type === "element" && parent.tagName === "style")
        node.value = rewrite(node.value)
    } else if (node.type === "element") {
      rewriteProperties(node, ids, rename, rewrite)
    }
  })
}

/** An mdast node that only carries the hast to emit for a rendered diagram. */
export interface Diagram {
  type: "diagram"
  data: Data
  position?: Code["position"]
}

declare module "mdast" {
  interface RootContentMap {
    diagram: Diagram
  }
  interface BlockContentMap {
    diagram: Diagram
  }
}

export type DiagramOptions = {
  /** Renderer name, added as a class: `<figure class="diagram {kind}">`. */
  kind: string
  /** Accessible name used when the code fence has no `title="…"`. */
  fallbackLabel: string
}

const text = (value: string): ElementContent => ({ type: "text", value })

const element = (
  tagName: string,
  properties: Element["properties"],
  children: ElementContent[]
): Element => ({ type: "element", tagName, properties, children })

/** The SVG's intrinsic width in px, from its width attribute or viewBox. */
const intrinsicWidth = (svg: Element): number | undefined => {
  const width = Number.parseFloat(String(svg.properties.width ?? ""))
  if (Number.isFinite(width) && width > 0) return width
  const viewBoxWidth = Number.parseFloat(
    String(svg.properties.viewBox ?? "").split(/[\s,]+/)[2] ?? ""
  )
  return Number.isFinite(viewBoxWidth) && viewBoxWidth > 0
    ? viewBoxWidth
    : undefined
}

/**
 * Replaces a fenced code block with an accessible figure:
 *
 * ```html
 * <figure class="diagram {kind}" style="--diagram-width: …px">
 *   <div class="diagram-canvas" tabindex="0"><svg role="img" aria-label="…"></div>
 *   <figcaption>title</figcaption>              <!-- only with title="…" -->
 *   <details class="diagram-source"><summary>…</summary><pre><code>source</code></pre></details>
 * </figure>
 * ```
 *
 * - The SVG is one image with a name (the title, or a fallback such as
 *   "シーケンス図"); the diagram's source in `<details>` is its text
 *   alternative.
 * - The canvas scrolls horizontally instead of shrinking the text on
 *   narrow screens, and is focusable so it can be scrolled by keyboard.
 *
 * The code block becomes a dedicated `diagram` node, since
 * mdast-util-to-hast always wraps `code` nodes in `<pre>`; its hName /
 * hChildren (instead of a raw `html` node) keep this working in MDX, which
 * does not accept raw HTML nodes.
 */
export const replaceWithDiagram = (
  parent: Parent,
  node: Code,
  svg: Element,
  { kind, fallbackLabel }: DiagramOptions
): void => {
  const title = node.meta?.match(/(?:^|\s)title="([^"]*)"/)?.[1]
  svg.properties.role = "img"
  svg.properties.ariaLabel = title || fallbackLabel

  const children: ElementContent[] = [
    element("div", { className: ["diagram-canvas"], tabIndex: 0 }, [svg]),
  ]
  if (title) children.push(element("figcaption", {}, [text(title)]))
  children.push(
    element("details", { className: ["diagram-source"] }, [
      element("summary", {}, [text("図のソースコード")]),
      element("pre", {}, [
        element("code", { className: [`language-${node.lang ?? kind}`] }, [
          text(node.value),
        ]),
      ]),
    ])
  )

  const width = intrinsicWidth(svg)
  const index = parent.children.indexOf(node)
  if (index === -1) throw new Error("code block is not a child of its parent")
  const diagram: Diagram = {
    type: "diagram",
    data: {
      hName: "figure",
      hProperties: {
        className: ["diagram", kind],
        ...(width ? { style: `--diagram-width: ${width}px` } : {}),
      },
      hChildren: children,
    },
    position: node.position,
  }
  parent.children.splice(index, 1, diagram)
}
