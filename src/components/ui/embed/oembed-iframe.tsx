import { type Component, createMemo, Show } from "solid-js"

import { Link, Paragraph } from "@/components/typography"
import { resolveOEmbedIframe } from "@/lib/oembed/iframe"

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
      {(iframe) => (
        <div
          class="mx-auto my-6 w-full max-w-(--breakpoint-md) overflow-hidden rounded-lg"
          style={
            iframe().layout === "aspect-ratio" &&
            iframe().width &&
            iframe().height
              ? { "aspect-ratio": `${iframe().width} / ${iframe().height}` }
              : iframe().layout === "aspect-ratio"
                ? { "aspect-ratio": "16 / 9" }
                : { height: `${iframe().height ?? 152}px` }
          }
        >
          <iframe
            src={iframe().src}
            title={iframe().title ?? props.url}
            class="h-full w-full border-0"
            loading="lazy"
            referrerpolicy="strict-origin-when-cross-origin"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            allowfullscreen
            sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-presentation"
          />
        </div>
      )}
    </Show>
  )
}
