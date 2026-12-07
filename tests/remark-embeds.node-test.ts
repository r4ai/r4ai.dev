import assert from "node:assert/strict"
import { afterEach, test } from "node:test"

import remarkGfm from "remark-gfm"
import remarkParse from "remark-parse"
import { unified } from "unified"

import remarkEmbeds from "../src/lib/unified-plugins/remark-embeds/index.ts"

const originalFetch = globalThis.fetch

afterEach(() => {
  globalThis.fetch = originalFetch
})

const stubFetch = (handler: () => Promise<Response>) => {
  globalThis.fetch = handler as typeof fetch
}

const run = async (markdown: string) => {
  const processor = unified().use(remarkParse).use(remarkGfm).use(remarkEmbeds)
  return processor.run(processor.parse(markdown))
}

const kinds = async (markdown: string) =>
  (await run(markdown)).children.map((node) =>
    node.type === "paragraph"
      ? "paragraph"
      : (node as { data?: { hName?: string } }).data?.hName
  )

test("turns a bare URL on its own line into an iframe embed", async () => {
  const [node] = (await run("https://www.youtube.com/watch?v=WRVsOCh907o"))
    .children
  assert.deepEqual((node as { data?: unknown }).data, {
    hName: "embed-iframe",
    hProperties: {
      provider: "YouTube",
      src: "https://www.youtube-nocookie.com/embed/WRVsOCh907o",
      aspectRatio: "16 / 9",
    },
  })
})

test("embeds X posts", async () => {
  assert.deepEqual(await kinds("https://x.com/jack/status/20"), ["embed-tweet"])
})

test("supports Zenn's @[service](argument) syntax", async () => {
  const [node] = (
    await run("@[speakerdeck](4f926da9cb4cd0001f00a1ff?slide=24)")
  ).children
  assert.equal(
    (node as { data?: { hProperties?: { src?: string } } }).data?.hProperties
      ?.src,
    "https://speakerdeck.com/player/4f926da9cb4cd0001f00a1ff?slide=24"
  )
})

test("leaves inline links and labelled links alone", async () => {
  assert.deepEqual(
    await kinds(
      [
        "see https://www.youtube.com/watch?v=WRVsOCh907o",
        "[video](https://www.youtube.com/watch?v=WRVsOCh907o)",
        "@[unknown](https://www.youtube.com/watch?v=WRVsOCh907o)",
      ].join("\n\n")
    ),
    ["paragraph", "paragraph", "paragraph"]
  )
})

test("leaves unknown URLs for the link card", async () => {
  stubFetch(async () => new Response("", { status: 404 }))
  assert.deepEqual(await kinds("https://example.com/article"), ["paragraph"])
})

test("renders GitHub files as code blocks with line numbers", async () => {
  stubFetch(async () => new Response("a\nb\nc\n"))
  const [node] = (
    await run(
      "https://github.com/octocat/Spoon-Knife/blob/main/README.md#L2-L3"
    )
  ).children
  assert.equal(node?.type, "embed")
  assert.deepEqual((node as { data?: unknown }).data, {
    hName: "embed-code",
    hProperties: {
      provider: "GitHub",
      url: "https://github.com/octocat/Spoon-Knife/blob/main/README.md#L2-L3",
      source: "octocat/Spoon-Knife",
      sourceUrl: "https://github.com/octocat/Spoon-Knife",
      title: "README.md",
      ref: "main",
      lines: "2〜3行目",
    },
  })
  assert.deepEqual((node as { children?: unknown }).children, [
    {
      type: "code",
      lang: "md",
      meta: "showLineNumbers startLine=2",
      value: "b\nc",
    },
  ])
})

test("falls back to the link and reports when fetching fails", async () => {
  stubFetch(async () => {
    throw new Error("network down")
  })
  const file = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkEmbeds)
    .use(function () {
      // Only the transform result matters here.
      this.compiler = () => ""
    })
    .process("https://gist.github.com/r4ai/0123abcd")
  assert.match(String(file.messages[0]?.message), /network down/)
})
