import assert from "node:assert/strict"
import { test } from "node:test"

import remarkD2 from "../src/lib/unified-plugins/remark-d2/index.ts"
import { markdownToHtml } from "./diagram-test-utils.ts"

const diagram = "```d2\nサーバー -> クライアント: レスポンス\n```"
const render = (markdown: string) => markdownToHtml(markdown, remarkD2)

test("renders a d2 block to an inline SVG figure", async () => {
  const { html, messages } = await render(diagram)
  assert.match(
    html,
    /^<figure class="diagram d2" style="--diagram-width: \d+px"><div class="diagram-canvas" tabindex="0"><svg [^>]*role="img" aria-label="D2 の図"/
  )
  assert.ok(html.includes('<details class="diagram-source">'))
  assert.ok(html.includes("サーバー"))
  // the only <pre> left is the source inside <details>
  assert.equal(html.match(/<pre>/g)?.length, 1)
  assert.deepEqual(messages, [])
})

test("follows the site's dark mode instead of the OS preference", async () => {
  const { html } = await render(diagram)
  assert.ok(!html.includes("prefers-color-scheme"))
  assert.ok(html.includes('[data-color-scheme="dark"] .d2-'))
})

test("uses the site's zinc palette in both schemes", async () => {
  const { html } = await render(diagram)
  // light: zinc-950 text / zinc-600 strokes; dark: zinc-50 / zinc-400
  assert.match(html, /\.d2-\d+ \.fill-N1\{fill:#09090b\}/i)
  assert.match(html, /\.d2-\d+ \.stroke-B1\{stroke:#52525b\}/i)
  assert.match(
    html,
    /\[data-color-scheme="dark"\] \.d2-\d+ \.fill-N1\{fill:#fafafa\}/i
  )
  assert.match(
    html,
    /\[data-color-scheme="dark"\] \.d2-\d+ \.stroke-B1\{stroke:#a1a1aa\}/i
  )
})

test("drops the opaque background rect", async () => {
  const { html } = await render(diagram)
  assert.doesNotMatch(html, /<rect[^>]*class=" fill-N7" stroke-width="0"/)
})

test("gives identical diagrams on one page distinct ids", async () => {
  const { html } = await render(
    "```d2 sketch\na -> b\n```\n\n```d2 sketch\na -> b\n```"
  )
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])
  assert.ok(ids.length > 0)
  assert.equal(new Set(ids).size, ids.length)
})

test("keeps invalid diagrams as code blocks with a warning", async () => {
  const { html, messages } = await render("```d2\na -> {\n```")
  assert.ok(html.includes('<code class="language-d2">'))
  assert.equal(messages.length, 1)
  assert.ok(messages[0]?.includes("connection missing destination"))
})

test("leaves other code blocks alone", async () => {
  const { html } = await render("```ts\nconst a = 1\n```")
  assert.equal(
    html,
    '<pre><code class="language-ts">const a = 1\n</code></pre>'
  )
})

test("gives the outer svg its intrinsic size", async () => {
  const { html } = await render(diagram)
  const outer =
    /<div class="diagram-canvas" tabindex="0"><svg ([^>]*)>/.exec(html)?.[1] ??
    ""
  const [, , w, h] = /viewBox="([^"]+)"/.exec(outer)?.[1]?.split(" ") ?? []
  assert.ok(outer.includes(`width="${w}"`))
  assert.ok(outer.includes(`height="${h}"`))
})

test("ignores option-like words inside a quoted title", async () => {
  const quoted = await render(
    '```d2 title="A sketch with layout=elk pad=200"\na -> b\n```'
  )
  const plain = await render("```d2\na -> b\n```")
  const sketch = await render("```d2 sketch\na -> b\n```")
  assert.ok(quoted.html.includes("<figcaption>"))
  assert.ok(sketch.html.includes("streaks"))
  assert.ok(!quoted.html.includes("streaks"))
  const viewBox = (html: string) => /viewBox="([^"]+)"/.exec(html)?.[1]
  assert.equal(viewBox(quoted.html), viewBox(plain.html))
})
