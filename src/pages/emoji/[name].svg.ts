import { icons } from "@iconify-json/fluent-emoji"
import type { APIRoute, GetStaticPaths } from "astro"
import { getCollection } from "astro:content"

import { getIconHtml } from "@/lib/utils"
import { DEFAULT_POST_ICON, resolvePostIcon } from "@/lib/utils/post-icon"

/**
 * Post icons as standalone, cacheable SVG files.
 *
 * Fluent Emoji SVGs weigh up to ~50 KB each; inlining one per card made the
 * post list HTML ~0.5 MB. As files they load off the critical path and are
 * cached across pages.
 */
export const getStaticPaths = (async () => {
  const posts = await getCollection("posts")
  const names = new Set([
    DEFAULT_POST_ICON,
    ...posts.map((post) => resolvePostIcon(post.data.icon)),
  ])
  return [...names].map((name) => ({ params: { name } }))
}) satisfies GetStaticPaths

export const GET: APIRoute = async ({ params }) =>
  new Response(await getIconHtml(icons, params.name!), {
    headers: { "Content-Type": "image/svg+xml" },
  })
