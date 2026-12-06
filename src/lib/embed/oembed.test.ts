import { describe, expect, it } from "vitest"

import { resolveOEmbedIframe } from "./oembed"

const oEmbed = (value: Record<string, unknown>) => JSON.stringify(value)

describe("resolveOEmbedIframe", () => {
  it("extracts a YouTube player iframe", () => {
    expect(
      resolveOEmbedIframe(
        oEmbed({
          type: "video",
          provider_name: "YouTube",
          width: 200,
          height: 113,
          html: '<iframe width="200" height="113" src="https://www.youtube.com/embed/Gy5vAs_jQSo?feature=oembed" title="Video"></iframe>',
        })
      )
    ).toEqual({
      provider: "YouTube",
      src: "https://www.youtube.com/embed/Gy5vAs_jQSo?feature=oembed",
      title: "Video",
      aspectRatio: "200 / 113",
    })
  })

  it("accepts an already parsed response", () => {
    expect(
      resolveOEmbedIframe({
        html: '<iframe src="https://speakerdeck.com/player/abc"></iframe>',
      })
    ).toMatchObject({ src: "https://speakerdeck.com/player/abc" })
  })

  it("decodes HTML entities and uses a fixed height for Spotify", () => {
    expect(
      resolveOEmbedIframe(
        oEmbed({
          type: "rich",
          width: 456,
          height: 152,
          title: "Track",
          html: '<iframe width="100%" height="152" src="https://open.spotify.com/embed/track/abc?si=1&amp;utm_source=oembed"></iframe>',
        })
      )
    ).toMatchObject({
      src: "https://open.spotify.com/embed/track/abc?si=1&utm_source=oembed",
      title: "Track",
      height: 152,
      srcDark:
        "https://open.spotify.com/embed/track/abc?si=1&utm_source=oembed&theme=0",
    })
  })

  it("rejects providers that are not allowlisted", () => {
    expect(
      resolveOEmbedIframe(
        oEmbed({ html: '<iframe src="https://evil.example/embed/x"></iframe>' })
      )
    ).toBeUndefined()
  })

  it("rejects non-iframe HTML such as script-based embeds", () => {
    expect(
      resolveOEmbedIframe(
        oEmbed({
          html: '<blockquote class="reddit-embed-bq"></blockquote><script src="https://embed.reddit.com/widgets.js"></script>',
        })
      )
    ).toBeUndefined()
  })

  it("returns undefined for malformed input", () => {
    expect(resolveOEmbedIframe("not json")).toBeUndefined()
    expect(resolveOEmbedIframe("null")).toBeUndefined()
    expect(resolveOEmbedIframe(oEmbed({ html: 1 }))).toBeUndefined()
  })
})
