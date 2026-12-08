import type { Root as HastRoot } from "hast"
import type { Root } from "mdast"
import { rehype } from "rehype"
import remarkParse from "remark-parse"
import remarkRehype from "remark-rehype"
import { type Plugin, type Processor, unified } from "unified"

function htmlCompiler(this: Processor) {
  this.compiler = (tree) =>
    rehype()
      .data("settings", { fragment: true })
      .stringify(tree as HastRoot)
}

/** Runs Markdown through a remark plugin and returns the HTML and messages. */
export const markdownToHtml = async (
  markdown: string,
  plugin: Plugin<[], Root>
) => {
  const file = await unified()
    .use(remarkParse)
    .use(plugin)
    .use(remarkRehype)
    .use(htmlCompiler)
    .process(markdown)
  return { html: String(file), messages: file.messages.map(String) }
}
