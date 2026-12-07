/**
 * Allowlist of third-party embed endpoints that may be loaded in an iframe.
 *
 * Every iframe the site renders for an embed goes through
 * {@link resolveAllowedEmbedUrl}, both when the URL is resolved at build time
 * and again when the component renders it. Provider HTML is never inserted.
 */

type AllowedEmbedEndpoint = {
  hosts: readonly string[]
  path: RegExp
}

export const allowedEmbedEndpoints: readonly AllowedEmbedEndpoint[] = [
  {
    hosts: ["www.youtube.com", "www.youtube-nocookie.com"],
    path: /^\/embed\/[\w-]+$/,
  },
  { hosts: ["player.vimeo.com"], path: /^\/video\/\d+$/ },
  { hosts: ["speakerdeck.com"], path: /^\/player\/\w+$/ },
  {
    hosts: ["www.slideshare.net"],
    path: /^\/slideshow\/embed_code\/key\/[\w-]+$/,
  },
  { hosts: ["www.docswell.com"], path: /^\/slide\/\w+\/embed$/ },
  { hosts: ["open.spotify.com"], path: /^\/embed\/[\w/-]+$/ },
  { hosts: ["w.soundcloud.com"], path: /^\/player\/?$/ },
  { hosts: ["codepen.io"], path: /^\/[\w-]+\/embed\/[\w-]+$/ },
  { hosts: ["jsfiddle.net"], path: /^\/(?:[\w-]+\/){1,3}embedded\/[\w,/-]*$/ },
  { hosts: ["codesandbox.io"], path: /^\/embed\/[\w-]+$/ },
  { hosts: ["stackblitz.com"], path: /^\/(?:edit|github|fork)\/[\w./-]+$/ },
  {
    hosts: ["embed.figma.com"],
    path: /^\/(?:design|proto|board|slides|deck)\/\w+(?:\/[^/]*)?$/,
  },
  { hosts: ["blueprintue.com"], path: /^\/render\/[\w-]+\/?$/ },
]

/**
 * Returns `src` as a URL when it is an HTTPS URL on an allowlisted embed
 * endpoint, otherwise `undefined`.
 */
export const resolveAllowedEmbedUrl = (src: string): URL | undefined => {
  let url: URL
  try {
    url = new URL(src)
  } catch {
    return undefined
  }
  if (url.protocol !== "https:" || url.username || url.password || url.port) {
    return undefined
  }
  const allowed = allowedEmbedEndpoints.some(
    (endpoint) =>
      endpoint.hosts.includes(url.hostname) && endpoint.path.test(url.pathname)
  )
  return allowed ? url : undefined
}
