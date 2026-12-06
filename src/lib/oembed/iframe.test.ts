import { describe, expect, it } from "vitest"

import { resolveAllowedEmbedUrl, resolveOEmbedIframe } from "./iframe"

const oEmbed = (value: Record<string, unknown>) => JSON.stringify(value)

describe("resolveOEmbedIframe", () => {
  it("extracts a YouTube player iframe", () => {
    expect(
      resolveOEmbedIframe(
        oEmbed({
          type: "video",
          width: 200,
          height: 113,
          html: '<iframe width="200" height="113" src="https://www.youtube.com/embed/Gy5vAs_jQSo?feature=oembed" title="Video"></iframe>',
        })
      )
    ).toEqual({
      src: "https://www.youtube.com/embed/Gy5vAs_jQSo?feature=oembed",
      title: "Video",
      width: 200,
      height: 113,
      layout: "aspect-ratio",
    })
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
      layout: "fixed-height",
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

describe("resolveAllowedEmbedUrl", () => {
  it.each([
    "http://www.youtube.com/embed/x",
    "javascript:alert(1)",
    "https://www.youtube.com/watch?v=x",
    "https://www.youtube.com.evil.example/embed/x",
    "https://user@www.youtube.com/embed/x",
    "https://www.youtube.com:8443/embed/x",
    "//www.youtube.com/embed/x",
  ])("rejects %s", (src) => {
    expect(resolveAllowedEmbedUrl(src)).toBeUndefined()
  })

  it.each([
    "https://www.youtube-nocookie.com/embed/x",
    "https://player.vimeo.com/video/1",
    "https://speakerdeck.com/player/abc",
    "https://www.slideshare.net/slideshow/embed_code/key/abc",
    "https://w.soundcloud.com/player/?url=x",
  ])("accepts %s", (src) => {
    expect(resolveAllowedEmbedUrl(src)).toBeDefined()
  })
})
