/**
 * Helpers for "shared element" view transitions between a list page and a
 * detail page (e.g. a post card ⇄ the post header).
 *
 * Giving every card in a list a `view-transition-name` would make the browser
 * capture all of them on every navigation. Instead, cards declare the name
 * they *would* use in `data-view-transition-name`, and only the card linking
 * to the page being navigated to / from gets it applied as an inline style.
 *
 * Markup on the list page:
 *
 * ```html
 * <a href="/posts/foo" data-view-transition-href="/posts/foo">
 *   <svg data-view-transition-name="post-icon-foo" />
 *   <h3 data-view-transition-name="post-title-foo">Foo</h3>
 * </a>
 * ```
 */

export const VIEW_TRANSITION_HREF_ATTR = "data-view-transition-href"
export const VIEW_TRANSITION_NAME_ATTR = "data-view-transition-name"

export const normalizePath = (url: string, base: string): string => {
  const pathname = new URL(url, base).pathname.replace(/\/+$/, "")
  return pathname === "" ? "/" : pathname
}

/** Elements inside the link(s) pointing to `url` that declare a transition name */
export const findSharedElements = (
  root: ParentNode,
  url: string,
  base: string
): HTMLElement[] => {
  const target = normalizePath(url, base)
  return [
    ...root.querySelectorAll<HTMLElement>(`[${VIEW_TRANSITION_HREF_ATTR}]`),
  ]
    .filter(
      (link) =>
        normalizePath(link.getAttribute(VIEW_TRANSITION_HREF_ATTR)!, base) ===
        target
    )
    .flatMap((link) => [
      ...link.querySelectorAll<HTMLElement>(`[${VIEW_TRANSITION_NAME_ATTR}]`),
    ])
}

export const applySharedElementNames = (
  elements: Iterable<HTMLElement>,
  enabled: boolean
) => {
  for (const element of elements) {
    element.style.viewTransitionName = enabled
      ? (element.getAttribute(VIEW_TRANSITION_NAME_ATTR) ?? "")
      : ""
  }
}

export const clearSharedElementNames = (root: ParentNode) =>
  applySharedElementNames(
    root.querySelectorAll<HTMLElement>(`[${VIEW_TRANSITION_NAME_ATTR}]`),
    false
  )
