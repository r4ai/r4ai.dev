import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import test from "node:test"

const embedDir = new URL("../../src/components/ui/embed/", import.meta.url)
const read = (name: string) => readFile(new URL(name, embedDir), "utf8")

test("video oEmbed rendering does not inject provider HTML", async () => {
  const component = await read("oembed-video.tsx")
  const oEmbedIframe = await read("oembed-iframe.tsx")
  const embedIframe = await read("embed-iframe.tsx")

  for (const source of [component, oEmbedIframe]) {
    assert.doesNotMatch(source, /innerHTML/)
  }
  for (const source of [component, oEmbedIframe, embedIframe]) {
    assert.doesNotMatch(source, /JSON\.parse\(props\.oEmbed\)/)
  }
  // The only innerHTML is the static theme-sync script, which interpolates
  // nothing: it reads URLs from data attributes checked at build time.
  for (const match of embedIframe.matchAll(/innerHTML=\{([^}]*)\}/g)) {
    assert.equal(match[1], "IFRAME_THEME_SCRIPT")
  }
  assert.doesNotMatch(await read("theme-scripts.ts"), /\$\{/)
  assert.match(component, /<OEmbedIframe /)
  // Only allowlisted embed URLs are framed; everything else is a link.
  assert.match(oEmbedIframe, /resolveOEmbedIframe\(props\.oEmbed\)/)
  assert.match(oEmbedIframe, /<Link href=\{props\.url\}>\{props\.url\}<\/Link>/)
  assert.match(embedIframe, /resolveAllowedEmbedUrl\(props\.src\)/)
  assert.match(embedIframe, /sandbox="/)
  assert.doesNotMatch(embedIframe, /allow-top-navigation/)
})
