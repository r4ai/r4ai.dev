import { type Component, createMemo, Show } from "solid-js"

import { Link, Paragraph } from "@/components/typography"
import { resolveOEmbedIframe } from "@/lib/embed/oembed"

import { EmbedIframe } from "./embed-iframe"

export type OEmbedIframeProps = {
  url: string
  oEmbed: string
}

/**
 * Renders an oEmbed `video` / `rich` response as a site-controlled iframe.
 * Provider HTML is never injected: only allowlisted embed URLs are used, and
 * anything else falls back to a plain link to the original URL.
 */
export const OEmbedIframe: Component<OEmbedIframeProps> = (props) => {
  const iframe = createMemo(() => resolveOEmbedIframe(props.oEmbed))

  return (
    <Show
      when={iframe()}
      fallback={
        <Paragraph>
          <Link href={props.url}>{props.url}</Link>
        </Paragraph>
      }
    >
      {(iframe) => <EmbedIframe {...iframe()} />}
    </Show>
  )
}
