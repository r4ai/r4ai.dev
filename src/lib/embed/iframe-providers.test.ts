import { describe, expect, it } from "vitest"

import { parseYouTubeTime, resolveIframeEmbed } from "./iframe-providers"

const src = (url: string) => resolveIframeEmbed(new URL(url))?.src
const variants = (url: string) => {
  const embed = resolveIframeEmbed(new URL(url))
  return [embed?.src, embed?.srcDark]
}

describe("resolveIframeEmbed", () => {
  it.each([
    [
      "https://www.youtube.com/watch?v=WRVsOCh907o",
      "https://www.youtube-nocookie.com/embed/WRVsOCh907o",
    ],
    [
      "https://youtu.be/X8NBvQDDXXc?t=1m30s",
      "https://www.youtube-nocookie.com/embed/X8NBvQDDXXc?start=90",
    ],
    [
      "https://www.youtube.com/shorts/WRVsOCh907o",
      "https://www.youtube-nocookie.com/embed/WRVsOCh907o",
    ],
    [
      "https://codepen.io/noeldelgado/pen/BaogqYy",
      "https://codepen.io/noeldelgado/embed/BaogqYy?default-tab=result&theme-id=light",
    ],
    [
      "https://codepen.io/noeldelgado/pen/BaogqYy?default-tab=html,css",
      "https://codepen.io/noeldelgado/embed/BaogqYy?default-tab=html%2Ccss&theme-id=light",
    ],
    [
      "https://jsfiddle.net/r4aijp/1e08bp7y/",
      "https://jsfiddle.net/r4aijp/1e08bp7y/embedded/js,html,css,result/light/",
    ],
    [
      "https://jsfiddle.net/9wkngdue/embedded/js,result/dark/",
      "https://jsfiddle.net/9wkngdue/embedded/js,result/dark/",
    ],
    [
      "https://codesandbox.io/embed/guess-movie-erpn1?fontsize=14",
      "https://codesandbox.io/embed/guess-movie-erpn1?fontsize=14&theme=light",
    ],
    [
      "https://codesandbox.io/s/abc123",
      "https://codesandbox.io/embed/abc123?theme=light",
    ],
    [
      "https://codesandbox.io/p/sandbox/modest-rain-sjpj2s",
      "https://codesandbox.io/embed/sjpj2s?theme=light",
    ],
    [
      "https://stackblitz.com/edit/angular-examples?file=src/main.ts",
      "https://stackblitz.com/edit/angular-examples?file=src%2Fmain.ts&embed=1&theme=light",
    ],
    [
      "https://www.figma.com/file/nrPSsILSYjesyc5UHjYYa4/Embed-Kit-2.0-examples",
      "https://embed.figma.com/design/nrPSsILSYjesyc5UHjYYa4/Embed-Kit-2.0-examples?embed-host=r4ai.dev&theme=light",
    ],
    [
      "https://www.figma.com/proto/nrPSsILSYjesyc5UHjYYa4?node-id=5-3",
      "https://embed.figma.com/proto/nrPSsILSYjesyc5UHjYYa4?node-id=5-3&embed-host=r4ai.dev&theme=light",
    ],
    [
      "https://blueprintue.com/blueprint/xmdvzpam/",
      "https://blueprintue.com/render/xmdvzpam/",
    ],
    [
      "https://www.docswell.com/s/ku-suke/LK7J5V-hello-docswell#p13",
      "https://www.docswell.com/slide/LK7J5V/embed#p13",
    ],
    [
      "https://www.docswell.com/s/ku-suke/LK7J5V-hello-docswell/13",
      "https://www.docswell.com/slide/LK7J5V/embed#p13",
    ],
    [
      "https://www.docswell.com/slide/LK7J5V/embed",
      "https://www.docswell.com/slide/LK7J5V/embed",
    ],
    [
      "https://speakerdeck.com/player/4f926da9cb4cd0001f00a1ff?slide=24",
      "https://speakerdeck.com/player/4f926da9cb4cd0001f00a1ff?slide=24",
    ],
    [
      "https://www.slideshare.net/slideshow/embed_code/key/EP6Yf9I2idPXCb",
      "https://www.slideshare.net/slideshow/embed_code/key/EP6Yf9I2idPXCb",
    ],
  ])("%s → %s", (url, expected) => {
    expect(src(url)).toBe(expected)
  })

  it.each([
    "https://www.youtube.com/watch?v=short",
    "https://www.youtube.com/@channel",
    "https://codepen.io/noeldelgado",
    "https://jsfiddle.net/",
    "https://stackblitz.com/",
    "https://www.figma.com/community/file/123",
    // Page URLs that need oEmbed are not resolved here.
    "https://speakerdeck.com/oracle4engineer/get-started-github-actions",
    "https://www.slideshare.net/ClarkBoyd/chatgpt",
    "https://example.com/embed/x",
  ])("does not resolve %s", (url) => {
    expect(src(url)).toBeUndefined()
  })
})

describe("theme variants", () => {
  it.each([
    [
      "https://codepen.io/a/pen/b",
      "https://codepen.io/a/embed/b?default-tab=result&theme-id=light",
      "https://codepen.io/a/embed/b?default-tab=result&theme-id=dark",
    ],
    [
      "https://jsfiddle.net/a/b/embedded/js,result/",
      "https://jsfiddle.net/a/b/embedded/js,result/light/",
      "https://jsfiddle.net/a/b/embedded/js,result/dark/",
    ],
    [
      "https://stackblitz.com/edit/x",
      "https://stackblitz.com/edit/x?embed=1&theme=light",
      "https://stackblitz.com/edit/x?embed=1&theme=dark",
    ],
  ])("%s", (url, light, dark) => {
    expect(variants(url)).toEqual([light, dark])
  })

  it.each([
    // The author chose a theme.
    "https://codepen.io/a/pen/b?theme-id=dark",
    "https://jsfiddle.net/a/b/embedded/js,result/dark/",
    "https://codesandbox.io/embed/abc?theme=dark",
    // No theme option.
    "https://www.youtube.com/watch?v=WRVsOCh907o",
  ])("has no dark variant for %s", (url) => {
    expect(variants(url)[1]).toBeUndefined()
  })
})

describe("parseYouTubeTime", () => {
  it.each([
    ["90", 90],
    ["90s", 90],
    ["1m30s", 90],
    ["1h", 3600],
    ["", undefined],
    ["abc", undefined],
  ])("%s → %s", (value, expected) => {
    expect(parseYouTubeTime(value)).toBe(expected)
  })
})
