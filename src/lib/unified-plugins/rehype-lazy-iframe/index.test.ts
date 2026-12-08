import type { Root } from "hast"
import { rehype } from "rehype"
import { unified } from "unified"
import { describe, expect, it } from "vitest"

import rehypeLazyIframe from "."

const process = async (html: string) =>
  String(
    await rehype()
      .data("settings", { fragment: true })
      .use(rehypeLazyIframe)
      .process(html)
  )

describe("rehypeLazyIframe", () => {
  it("adds loading=lazy to iframes", async () => {
    expect(await process('<iframe src="https://example.com"></iframe>')).toBe(
      '<iframe src="https://example.com" loading="lazy"></iframe>'
    )
  })

  it("keeps an explicit loading attribute", async () => {
    expect(
      await process(
        '<iframe src="https://example.com" loading="eager"></iframe>'
      )
    ).toBe('<iframe src="https://example.com" loading="eager"></iframe>')
  })

  it("leaves other elements alone", async () => {
    expect(await process('<img src="a.png">')).toBe('<img src="a.png">')
  })

  it("adds loading=lazy to MDX JSX iframes", async () => {
    // MDX JSX nodes are not part of the plain hast types
    const tree = {
      type: "root",
      children: [
        {
          type: "mdxJsxFlowElement",
          name: "iframe",
          attributes: [{ type: "mdxJsxAttribute", name: "src", value: "x" }],
          children: [],
        },
      ],
    }
    await unified()
      .use(rehypeLazyIframe)
      .run(tree as unknown as Root)
    expect(tree.children[0]?.attributes).toContainEqual({
      type: "mdxJsxAttribute",
      name: "loading",
      value: "lazy",
    })
  })
})
