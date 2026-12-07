/** A resolved, allowlisted iframe embed. */
export type IframeEmbed = {
  /** Provider name, used for styling and as a fallback title. */
  provider: string
  /** iframe URL; the light-theme variant when {@link IframeEmbed.srcDark} is set. */
  src: string
  /** Dark-theme variant of {@link IframeEmbed.src}, for providers that have one. */
  srcDark?: string
  title?: string
  /**
   * CSS `aspect-ratio` (e.g. `"16 / 9"`). When omitted, the iframe spans the
   * full width with a fixed {@link IframeEmbed.height}.
   */
  aspectRatio?: string
  /** Height in pixels when {@link IframeEmbed.aspectRatio} is not set. */
  height?: number
}
