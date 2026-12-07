import type { Component } from "solid-js"

import { OEmbedIframe } from "./oembed-iframe"

export type OEmbedRichProps = {
  url: string
  oEmbed: string
}

/**
 * Provider HTML is never injected: only allowlisted iframe embeds are
 * rendered, and anything else falls back to a link to the original URL.
 */
export const OEmbedRich: Component<OEmbedRichProps> = (props) => {
  return <OEmbedIframe url={props.url} oEmbed={props.oEmbed} />
}
