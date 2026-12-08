import type { Element, Root } from "hast"
import type { Plugin } from "unified"
import { visit } from "unist-util-visit"

type MdxJsxAttribute = {
  type: "mdxJsxAttribute"
  name: string
  value?: unknown
}

type MdxJsxElement = {
  type: "mdxJsxFlowElement" | "mdxJsxTextElement"
  name: string | null
  attributes: Array<MdxJsxAttribute | { type: string }>
}

const isMdxJsxElement = (node: { type: string }): node is MdxJsxElement => {
  const type = (node as { type?: unknown }).type
  return type === "mdxJsxFlowElement" || type === "mdxJsxTextElement"
}

/**
 * Adds `loading="lazy"` to every `<iframe>` that does not set `loading`, so
 * third-party embeds written as raw HTML / JSX in posts (Google Slides, …)
 * are only fetched when they are about to scroll into view.
 */
const rehypeLazyIframe: Plugin<[], Root> = () => (tree) => {
  visit(tree, (node: Root["children"][number] | Root | MdxJsxElement) => {
    if (node.type === "element") {
      const element = node as Element
      if (element.tagName === "iframe" && element.properties.loading == null) {
        element.properties.loading = "lazy"
      }
      return
    }
    if (isMdxJsxElement(node) && node.name === "iframe") {
      const hasLoading = node.attributes.some(
        (attribute) =>
          attribute.type === "mdxJsxAttribute" &&
          (attribute as MdxJsxAttribute).name === "loading"
      )
      if (!hasLoading) {
        node.attributes.push({
          type: "mdxJsxAttribute",
          name: "loading",
          value: "lazy",
        })
      }
    }
  })
}

export default rehypeLazyIframe
