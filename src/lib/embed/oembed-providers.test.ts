import { describe, expect, it } from "vitest"

import { normalizeOEmbedResponse, oEmbedProviders } from "./oembed-providers"

describe("normalizeOEmbedResponse", () => {
  it("stringifies a numeric version (Speaker Deck)", () => {
    expect(
      normalizeOEmbedResponse({ type: "rich", version: 1, width: 710 })
    ).toMatchObject({ version: "1", width: 710 })
  })

  it("coerces non-numeric dimensions to null (SoundCloud)", () => {
    expect(
      normalizeOEmbedResponse({ version: "1.0", width: "100%", height: "400" })
    ).toMatchObject({ width: null, height: 400 })
  })

  it("leaves absent dimensions absent", () => {
    expect(normalizeOEmbedResponse({ version: "1.0" })).toEqual({
      version: "1.0",
    })
  })
})

describe("oEmbedProviders", () => {
  it.each([
    ["youtube", "https://www.youtube.com/watch?v=x"],
    ["youtube", "https://youtu.be/x"],
    ["vimeo", "https://vimeo.com/1"],
    ["spotify", "https://open.spotify.com/track/x"],
    ["speakerdeck", "https://speakerdeck.com/a/b"],
    ["soundcloud", "https://soundcloud.com/a/b"],
  ] as const)("%s matches %s", (provider, url) => {
    expect(oEmbedProviders[provider].match(new URL(url))).toBe(true)
  })

  it("does not match lookalike hosts", () => {
    const url = new URL("https://www.youtube.com.evil.example/watch?v=x")
    expect(
      Object.values(oEmbedProviders).some((provider) =>
        (provider as { match: (url: URL) => boolean }).match(url)
      )
    ).toBe(false)
  })
})
