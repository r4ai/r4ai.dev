import { type Component, createMemo, Show } from "solid-js"

import { Link, Paragraph } from "@/components/typography"
import { resolveAllowedEmbedUrl } from "@/lib/embed/allowlist"

export type EmbedIframeProps = {
  provider: string
  src: string
  title?: string
  /** CSS aspect-ratio, e.g. `"16 / 9"`. */
  aspectRatio?: string
  /** Fixed height in pixels, used when `aspectRatio` is not set. */
  height?: number | string
}

const ASPECT_RATIO = /^\d+(?:\.\d+)? \/ \d+(?:\.\d+)?$/

/**
 * A site-controlled, sandboxed iframe for third-party embeds. The `src` is
 * checked against the embed allowlist again at render time; anything else
 * is shown as a plain link instead of being framed.
 */
export const EmbedIframe: Component<EmbedIframeProps> = (props) => {
  const src = createMemo(() => resolveAllowedEmbedUrl(props.src)?.href)
  const style = createMemo(() => {
    if (props.aspectRatio && ASPECT_RATIO.test(props.aspectRatio)) {
      return { "aspect-ratio": props.aspectRatio }
    }
    const height = Number(props.height)
    return {
      height: `${Number.isFinite(height) && height > 0 ? height : 400}px`,
    }
  })

  return (
    <Show
      when={src()}
      fallback={
        <Paragraph>
          <Link href={props.src}>{props.src}</Link>
        </Paragraph>
      }
    >
      {(src) => (
        <div
          class="mx-auto my-6 w-full max-w-(--breakpoint-md) overflow-hidden rounded-lg border"
          style={style()}
          data-embed={props.provider}
        >
          <iframe
            src={src()}
            title={props.title || `${props.provider} の埋め込み`}
            class="h-full w-full border-0"
            loading="lazy"
            referrerpolicy="strict-origin-when-cross-origin"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture; web-share"
            allowfullscreen
            sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-presentation allow-forms allow-modals"
          />
        </div>
      )}
    </Show>
  )
}
