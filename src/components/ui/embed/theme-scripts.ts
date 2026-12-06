/**
 * Static inline scripts that keep third-party embeds in step with the site's
 * color scheme (`<html data-color-scheme>`), including later toggles. They
 * contain no interpolated values: everything they need is read from data
 * attributes that were checked against the embed allowlist at build time.
 */

/**
 * Placed right after an embed's container. Picks `data-src-light` or
 * `data-src-dark` for its iframe before the iframe starts loading, and
 * swaps it when the color scheme changes.
 */
export const IFRAME_THEME_SCRIPT = `(() => {
  const root = document.documentElement
  const frame = document.currentScript?.previousElementSibling?.querySelector("iframe")
  if (!frame) return
  const apply = () => {
    const dark = root.dataset.colorScheme === "dark"
    const src = dark ? frame.dataset.srcDark : frame.dataset.srcLight
    if (src && frame.getAttribute("src") !== src) frame.setAttribute("src", src)
  }
  apply()
  root.addEventListener("changeResolvedColorScheme", apply)
})()`

/**
 * Placed right after an X post's blockquote. Sets the theme widgets.js
 * renders with, and re-themes the rendered post when the scheme changes.
 */
export const TWEET_THEME_SCRIPT = `(() => {
  const root = document.documentElement
  const script = document.currentScript
  const quote = script?.previousElementSibling
  const container = script?.parentElement
  if (!quote || !container) return
  const theme = () => (root.dataset.colorScheme === "dark" ? "dark" : "light")
  quote.dataset.theme = theme()
  root.addEventListener("changeResolvedColorScheme", () => {
    for (const frame of container.querySelectorAll("iframe")) {
      const src = new URL(frame.src)
      if (src.origin !== "https://platform.twitter.com") continue
      src.searchParams.set("theme", theme())
      if (frame.src !== src.href) frame.src = src.href
    }
  })
})()`
