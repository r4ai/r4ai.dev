import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import test from "node:test"

const embedDir = new URL("../../src/components/ui/embed/", import.meta.url)

test("video oEmbed rendering does not inject provider HTML", async () => {
  const component = await readFile(
    new URL("oembed-video.tsx", embedDir),
    "utf8"
  )
  const iframe = await readFile(new URL("oembed-iframe.tsx", embedDir), "utf8")

  for (const source of [component, iframe]) {
    assert.doesNotMatch(source, /innerHTML/)
    assert.doesNotMatch(source, /JSON\.parse\(props\.oEmbed\)/)
  }
  assert.match(component, /<OEmbedIframe /)
  // Only allowlisted embed URLs are rendered; everything else is a link.
  assert.match(iframe, /resolveOEmbedIframe\(props\.oEmbed\)/)
  assert.match(iframe, /<Link href=\{props\.url\}>\{props\.url\}<\/Link>/)
  assert.match(iframe, /sandbox=/)
})
