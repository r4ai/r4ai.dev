import { describe, expect, it } from "vitest"

import { zennEmbedToUrl } from "./zenn-syntax"

describe("zennEmbedToUrl", () => {
  it.each([
    ["codepen", "https://codepen.io/a/pen/b", "https://codepen.io/a/pen/b"],
    ["youtube", "X8NBvQDDXXc", "https://www.youtube.com/watch?v=X8NBvQDDXXc"],
    [
      "speakerdeck",
      "4f926da9cb4cd0001f00a1ff?slide=24",
      "https://speakerdeck.com/player/4f926da9cb4cd0001f00a1ff?slide=24",
    ],
    [
      "slideshare",
      "EP6Yf9I2idPXCb",
      "https://www.slideshare.net/slideshow/embed_code/key/EP6Yf9I2idPXCb",
    ],
    ["card", "https://example.com/", "https://example.com/"],
  ])("@[%s](%s)", (service, argument, expected) => {
    expect(zennEmbedToUrl(service, argument)).toBe(expected)
  })

  it.each([
    ["unknown", "https://example.com/"],
    ["codepen", "not-a-url"],
    ["youtube", "a b"],
    ["speakerdeck", "../x"],
  ])("rejects @[%s](%s)", (service, argument) => {
    expect(zennEmbedToUrl(service, argument)).toBeUndefined()
  })
})
