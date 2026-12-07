import { describe, expect, it } from "vitest"

import { resolveAllowedEmbedUrl } from "./allowlist"

describe("resolveAllowedEmbedUrl", () => {
  it.each([
    "http://www.youtube.com/embed/x",
    "javascript:alert(1)",
    "https://www.youtube.com/watch?v=x",
    "https://www.youtube.com.evil.example/embed/x",
    "https://user@www.youtube.com/embed/x",
    "https://www.youtube.com:8443/embed/x",
    "//www.youtube.com/embed/x",
    "https://codepen.io/user/pen/slug",
    "https://embed.figma.com/file/abc/../../x",
    "https://blueprintue.com/blueprint/abc/",
  ])("rejects %s", (src) => {
    expect(resolveAllowedEmbedUrl(src)).toBeUndefined()
  })

  it.each([
    "https://www.youtube-nocookie.com/embed/x",
    "https://player.vimeo.com/video/1",
    "https://speakerdeck.com/player/abc",
    "https://www.slideshare.net/slideshow/embed_code/key/abc",
    "https://www.docswell.com/slide/LK7J5V/embed#p13",
    "https://w.soundcloud.com/player/?url=x",
    "https://codepen.io/user/embed/slug?default-tab=result",
    "https://jsfiddle.net/user/abc/embedded/",
    "https://jsfiddle.net/abc/embedded/js,result/dark/",
    "https://codesandbox.io/embed/abc?view=preview",
    "https://stackblitz.com/edit/angular-examples?embed=1",
    "https://embed.figma.com/design/abc/Name?embed-host=r4ai.dev",
    "https://blueprintue.com/render/xmdvzpam/",
  ])("accepts %s", (src) => {
    expect(resolveAllowedEmbedUrl(src)).toBeDefined()
  })
})
