import { describe, expect, it } from "vitest"

import { parseTweetUrl } from "./tweet"

describe("parseTweetUrl", () => {
  it.each([
    [
      "https://twitter.com/jack/status/20",
      "https://twitter.com/jack/status/20",
    ],
    ["https://x.com/jack/status/20", "https://twitter.com/jack/status/20"],
    [
      "https://mobile.twitter.com/jack/status/20/photo/1",
      "https://twitter.com/jack/status/20",
    ],
  ])("%s", (url, expected) => {
    expect(parseTweetUrl(new URL(url))).toEqual({ url: expected, id: "20" })
  })

  it("keeps conversation=none", () => {
    expect(
      parseTweetUrl(new URL("https://x.com/jack/status/20?conversation=none"))
    ).toMatchObject({ conversation: "none" })
  })

  it.each([
    "https://x.com/jack",
    "https://x.com/jack/status/abc",
    "https://x.com.evil.example/jack/status/20",
    "https://example.com/jack/status/20",
  ])("rejects %s", (url) => {
    expect(parseTweetUrl(new URL(url))).toBeUndefined()
  })
})
