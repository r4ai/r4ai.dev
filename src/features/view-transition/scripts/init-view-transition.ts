/**
 * Inlined into <head> so the listeners are registered before the first
 * `pagereveal` event fires.
 */
import {
  applySharedElementNames,
  clearSharedElementNames,
  findSharedElements,
} from "@/features/view-transition/utils/shared-element"

// Outgoing page: name only the card that links to the destination
addEventListener("pageswap", (event) => {
  const url = event.activation?.entry?.url
  if (!event.viewTransition || !url) return
  applySharedElementNames(
    findSharedElements(document, url, location.href),
    true
  )
})

// Incoming page: name only the card that links to the page we came from
addEventListener("pagereveal", (event) => {
  // Names may be left over when the page is restored from the bfcache
  clearSharedElementNames(document)

  const from = (
    globalThis as { navigation?: { activation?: NavigationActivation | null } }
  ).navigation?.activation?.from?.url
  if (!event.viewTransition || !from) return

  const elements = findSharedElements(document, from, location.href)
  applySharedElementNames(elements, true)
  void event.viewTransition.ready
    .catch(() => {})
    .finally(() => applySharedElementNames(elements, false))
})
