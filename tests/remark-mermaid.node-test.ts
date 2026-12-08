import assert from "node:assert/strict"
import { test } from "node:test"

import remarkMermaid from "../src/lib/unified-plugins/remark-mermaid/index.ts"
import { markdownToHtml } from "./diagram-test-utils.ts"

const flowchart = "```mermaid\ngraph TD\n  A[開始] --> B{判定}\n```"
const render = (markdown: string) => markdownToHtml(markdown, remarkMermaid)

test("renders a mermaid block to an inline SVG figure", async () => {
  const { html, messages } = await render(flowchart)
  assert.match(html, /^<figure class="diagram mermaid"><svg /)
  assert.ok(html.includes("開始"))
  assert.ok(!html.includes("<pre>"))
  assert.deepEqual(messages, [])
})

test("themes the diagram with the site's CSS variables", async () => {
  const { html } = await render(flowchart)
  assert.ok(html.includes("--bg:hsl(var(--background))"))
  assert.ok(html.includes("--fg:hsl(var(--foreground))"))
})

test("does not load any external resource such as web fonts", async () => {
  const { html } = await render(flowchart)
  assert.doesNotMatch(html, /@import\b/)
  assert.doesNotMatch(html, /url\(\s*['"]?https?:/)
})

test("gives every diagram on a page its own ids", async () => {
  const { html } = await render(`${flowchart}\n\n${flowchart}`)
  assert.ok(html.includes('id="mermaid-0-arrowhead"'))
  assert.ok(html.includes('id="mermaid-1-arrowhead"'))
  assert.ok(html.includes("url(#mermaid-1-arrowhead)"))
})

test("adds a caption from title=", async () => {
  const { html } = await render(
    '```mermaid title="フロー"\ngraph LR\n  A --> B\n```'
  )
  assert.ok(html.includes('aria-label="フロー"'))
  assert.ok(html.includes("<figcaption>フロー</figcaption>"))
})

test("keeps unsupported diagrams as code blocks with a warning", async () => {
  const { html, messages } = await render(
    '```mermaid\npie title Pets\n  "Dogs": 1\n```'
  )
  assert.ok(html.includes('<code class="language-mermaid">'))
  assert.equal(messages.length, 1)
  assert.ok(messages[0]?.includes("Failed to render mermaid diagram"))
})

test("leaves other code blocks alone", async () => {
  const { html } = await render("```ts\nconst a = 1\n```")
  assert.equal(
    html,
    '<pre><code class="language-ts">const a = 1\n</code></pre>'
  )
})
