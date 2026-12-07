export type TweetEmbed = {
  /** Canonical post URL (`https://twitter.com/{user}/status/{id}`). */
  url: string
  id: string
  /** `"none"` hides the parent post of a reply (`?conversation=none`). */
  conversation?: "none"
}

const TWITTER_HOSTS = [
  "twitter.com",
  "www.twitter.com",
  "mobile.twitter.com",
  "x.com",
  "www.x.com",
]

/** Matches X (Twitter) post URLs such as `https://x.com/jack/status/20`. */
export const parseTweetUrl = (url: URL): TweetEmbed | undefined => {
  if (!TWITTER_HOSTS.includes(url.hostname)) return undefined
  const [user, kind, id] = url.pathname.split("/").slice(1)
  if (
    !user ||
    !/^\w{1,15}$/.test(user) ||
    kind !== "status" ||
    !id ||
    !/^\d{1,20}$/.test(id)
  ) {
    return undefined
  }
  return {
    url: `https://twitter.com/${user}/status/${id}`,
    id,
    ...(url.searchParams.get("conversation") === "none" && {
      conversation: "none" as const,
    }),
  }
}
