import { describe, expect, it } from "vitest"

import {
  fetchGistEmbed,
  fetchGitHubFileEmbed,
  languageOf,
  parseLineRange,
} from "./code-providers"

const fakeFetch =
  (routes: Record<string, string | object>): typeof fetch =>
  async (input) => {
    const body = routes[String(input)]
    if (body == null) return new Response("not found", { status: 404 })
    return typeof body === "string" ? new Response(body) : Response.json(body)
  }

describe("fetchGitHubFileEmbed", () => {
  const raw =
    "https://raw.githubusercontent.com/octocat/Spoon-Knife/main/src/index.ts"
  const fetcher = fakeFetch({ [raw]: "one\ntwo\nthree\nfour\n" })

  it("embeds a whole file", async () => {
    const embed = await fetchGitHubFileEmbed(
      new URL("https://github.com/octocat/Spoon-Knife/blob/main/src/index.ts"),
      { fetcher }
    )
    expect(embed).toEqual({
      provider: "GitHub",
      url: "https://github.com/octocat/Spoon-Knife/blob/main/src/index.ts",
      source: "octocat/Spoon-Knife",
      sourceUrl: "https://github.com/octocat/Spoon-Knife",
      title: "src/index.ts",
      ref: "main",
      lines: undefined,
      snippets: [
        {
          filename: "index.ts",
          lang: "ts",
          code: "one\ntwo\nthree\nfour",
          startLine: undefined,
        },
      ],
    })
  })

  it("embeds a line range", async () => {
    const embed = await fetchGitHubFileEmbed(
      new URL(
        "https://github.com/octocat/Spoon-Knife/blob/main/src/index.ts#L2-L3"
      ),
      { fetcher }
    )
    expect(embed?.lines).toBe("2〜3行目")
    expect(embed?.snippets[0]).toMatchObject({
      code: "two\nthree",
      startLine: 2,
    })
  })

  it("embeds a single line", async () => {
    const embed = await fetchGitHubFileEmbed(
      new URL(
        "https://github.com/octocat/Spoon-Knife/blob/main/src/index.ts#L3"
      ),
      { fetcher }
    )
    expect(embed?.lines).toBe("3行目")
    expect(embed?.snippets[0]).toMatchObject({ code: "three", startLine: 3 })
  })

  it("shortens commit SHAs", async () => {
    const sha = "0123456789abcdef0123456789abcdef01234567"
    const embed = await fetchGitHubFileEmbed(
      new URL(`https://github.com/o/r/blob/${sha}/a/b.rs#L1`),
      {
        fetcher: fakeFetch({
          [`https://raw.githubusercontent.com/o/r/${sha}/a/b.rs`]: "x",
        }),
      }
    )
    expect(embed).toMatchObject({ ref: "0123456", title: "a/b.rs" })
    expect(embed?.snippets[0]?.lang).toBe("rs")
  })

  it("skips binary files", async () => {
    const embed = await fetchGitHubFileEmbed(
      new URL("https://github.com/octocat/Spoon-Knife/blob/main/logo.png"),
      { fetcher: fakeFetch({}) }
    ).catch(() => "rejected")
    expect(embed).toBe("rejected")

    const png = "https://raw.githubusercontent.com/o/r/main/logo.png"
    await expect(
      fetchGitHubFileEmbed(
        new URL("https://github.com/o/r/blob/main/logo.png"),
        {
          fetcher: fakeFetch({ [png]: "\u0089PNG" }),
        }
      )
    ).resolves.toBeUndefined()
  })

  it.each([
    "https://github.com/octocat/Spoon-Knife",
    "https://github.com/octocat/Spoon-Knife/tree/main/src",
    "https://github.com/octocat/Spoon-Knife/blob/main",
    "https://gist.github.com/octocat/abc",
  ])("ignores %s", async (url) => {
    await expect(
      fetchGitHubFileEmbed(new URL(url), { fetcher: fakeFetch({}) })
    ).resolves.toBeUndefined()
  })
})

describe("fetchGistEmbed", () => {
  const base = "https://gist.github.com/r4ai/abc123"
  const fetcher = fakeFetch({
    [`${base}.json`]: { files: ["a.ts", "b.md"], description: " Demo " },
    "https://gist.githubusercontent.com/r4ai/abc123/raw/a.ts": "const a = 1\n",
    "https://gist.githubusercontent.com/r4ai/abc123/raw/b.md": "# b\n",
  })

  it("embeds every file", async () => {
    const embed = await fetchGistEmbed(new URL(base), { fetcher })
    expect(embed).toMatchObject({
      source: "r4ai",
      sourceUrl: "https://gist.github.com/r4ai",
      title: "Demo",
      description: undefined,
      fileCount: 2,
    })
    expect(embed?.snippets).toEqual([
      { filename: "a.ts", lang: "ts", code: "const a = 1" },
      { filename: "b.md", lang: "md", code: "# b" },
    ])
  })

  it("embeds only the requested file", async () => {
    const embed = await fetchGistEmbed(new URL(`${base}?file=b.md`), {
      fetcher,
    })
    // A single file becomes the title; the description adds to it.
    expect(embed).toMatchObject({
      title: "b.md",
      description: "Demo",
      fileCount: 1,
    })
    expect(embed?.snippets.map((s) => s.filename)).toEqual(["b.md"])
  })

  it("drops a description that repeats the file name", async () => {
    const embed = await fetchGistEmbed(new URL(base), {
      fetcher: fakeFetch({
        [`${base}.json`]: { files: ["hoge.md"], description: "hoge" },
        "https://gist.githubusercontent.com/r4ai/abc123/raw/hoge.md": "# hoge",
      }),
    })
    expect(embed).toMatchObject({ title: "hoge.md", description: undefined })
  })

  it("ignores non-gist URLs", async () => {
    await expect(
      fetchGistEmbed(new URL("https://gist.github.com/r4ai"), { fetcher })
    ).resolves.toBeUndefined()
  })
})

describe("helpers", () => {
  it.each([
    ["#L1", { start: 1, end: 1 }],
    ["#L1-L3", { start: 1, end: 3 }],
    ["#L1-3", { start: 1, end: 3 }],
    ["#L3-L1", undefined],
    ["#L0", undefined],
    ["", undefined],
  ])("parseLineRange(%s)", (hash, expected) => {
    expect(parseLineRange(hash)).toEqual(expected)
  })

  it.each([
    ["index.ts", "ts"],
    ["Dockerfile", "dockerfile"],
    ["README", "plaintext"],
    ["config.YML", "yml"],
  ])("languageOf(%s)", (filename, expected) => {
    expect(languageOf(filename)).toBe(expected)
  })
})
