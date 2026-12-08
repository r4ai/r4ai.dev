import { rehype } from "rehype"
import { describe, expect, it } from "vitest"

import { prefixSvgIds, svgToHast } from "."

const toHtml = (svg: ReturnType<typeof svgToHast>) =>
  rehype()
    .data("settings", { fragment: true })
    .stringify({ type: "root", children: [svg] })

describe("svgToHast", () => {
  it("parses an SVG string into an <svg> element", () => {
    const svg = svgToHast('<svg viewBox="0 0 1 1"><path d="M0 0"/></svg>')
    expect(svg.tagName).toBe("svg")
    expect(svg.properties.viewBox).toBe("0 0 1 1")
  })

  it("throws when there is no <svg>", () => {
    expect(() => svgToHast("<p>nope</p>")).toThrow()
  })
})

describe("prefixSvgIds", () => {
  it("renames ids and every reference to them", () => {
    const svg = svgToHast(
      [
        "<svg>",
        "<style>#arrow{fill:red} #arrow-open{fill:blue} .x{mask:url(#m)}</style>",
        '<defs><marker id="arrow"/><marker id="arrow-open"/><mask id="m"/></defs>',
        '<path marker-end="url(#arrow)" mask="url(#m)"/>',
        '<use href="#arrow-open"/>',
        "</svg>",
      ].join("")
    )
    prefixSvgIds(svg, "d-0")
    const html = toHtml(svg)
    expect(html).toContain('id="d-0-arrow"')
    expect(html).toContain('id="d-0-arrow-open"')
    expect(html).toContain('marker-end="url(#d-0-arrow)"')
    expect(html).toContain('mask="url(#d-0-m)"')
    expect(html).toContain('href="#d-0-arrow-open"')
    expect(html).toContain("#d-0-arrow{fill:red} #d-0-arrow-open{fill:blue}")
    expect(html).toContain("url(#d-0-m)")
  })

  it("does not rewrite ids mentioned in visible text", () => {
    const svg = svgToHast(
      '<svg><style>#arrow{}</style><marker id="arrow"/><text>See #arrow</text></svg>'
    )
    prefixSvgIds(svg, "p")
    const html = toHtml(svg)
    expect(html).toContain("<style>#p-arrow{}</style>")
    expect(html).toContain("<text>See #arrow</text>")
  })

  it("leaves unrelated hashes alone", () => {
    const svg = svgToHast('<svg><rect id="a" fill="#fff"/></svg>')
    prefixSvgIds(svg, "p")
    expect(toHtml(svg)).toContain('fill="#fff"')
  })
})
