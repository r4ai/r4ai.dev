import { type Component, createMemo, Show } from "solid-js"

import { Link, Paragraph } from "@/components/typography"
import { resolveAllowedEmbedUrl } from "@/lib/embed/allowlist"
import { cn } from "@/lib/utils"

import { IFRAME_THEME_SCRIPT } from "./theme-scripts"

export type EmbedIframeProps = {
  provider: string
  /** iframe URL; the light-theme variant when `srcDark` is set. */
  src: string
  /** Dark-theme variant of `src`, swapped in by the site's color scheme. */
  srcDark?: string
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
  const srcDark = createMemo(() =>
    props.srcDark ? resolveAllowedEmbedUrl(props.srcDark)?.href : undefined
  )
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
        <>
          <div
            // A ring (not a border) so the iframe keeps the exact height the
            // provider expects: Spotify switches to a compact layout below 152px.
            class={cn(
              "mx-auto my-6 w-full max-w-(--breakpoint-md) overflow-hidden rounded-lg",
              props.aspectRatio && "ring-border ring-1"
            )}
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
              data-src-light={srcDark() ? src() : undefined}
              data-src-dark={srcDark()}
            />
          </div>
          <Show when={srcDark()}>
            {/* eslint-disable-next-line solid/no-innerhtml */}
            <script innerHTML={IFRAME_THEME_SCRIPT} />
          </Show>
        </>
      )}
    </Show>
  )
}
