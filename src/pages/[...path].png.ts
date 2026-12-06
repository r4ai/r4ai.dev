import type { APIRoute, GetStaticPaths, InferGetStaticPropsType } from "astro"
import { getCollection } from "astro:content"

import {
  type OpenGraphImageSpec,
  renderOpenGraphImages,
} from "@/lib/open-graph"

/**
 * Every OpenGraph image on the site, keyed by its path without `.png`.
 */
const getOpenGraphImages = async (): Promise<
  Map<string, OpenGraphImageSpec>
> => {
  const posts = await getCollection("posts", ({ data }) =>
    import.meta.env.DEV ? true : !data.draft
  )
  return new Map([
    ["open-graph", { title: "r4ai.dev", variant: "site" }],
    ["contact", { title: "Contact" }],
    ["posts", { title: "Posts" }],
    ["projects", { title: "Projects" }],
    ...posts.map(
      (post) => [`posts/${post.id}`, { title: post.data.title }] as const
    ),
  ])
}

export const getStaticPaths = (async () =>
  [...(await getOpenGraphImages())].map(([path, spec]) => ({
    params: { path },
    props: { spec },
  }))) satisfies GetStaticPaths

type Props = InferGetStaticPropsType<typeof getStaticPaths>

// During the build, the first request renders every image in one Typst
// compilation and the rest are served from this cache.
let renderedImages: Promise<Map<string, Uint8Array<ArrayBuffer>>> | undefined

const renderAllImages = () =>
  (renderedImages ??= (async () => {
    const images = [...(await getOpenGraphImages())]
    const pngs = await renderOpenGraphImages(images.map(([, spec]) => spec))
    return new Map(images.map(([path], index) => [path, pngs[index]!]))
  })())

export const GET: APIRoute<Props> = async ({ params, props }) => {
  // In dev, render on demand so edits to titles show up right away.
  const image = import.meta.env.DEV
    ? (await renderOpenGraphImages([props.spec]))[0]
    : (await renderAllImages()).get(params.path ?? "")
  if (!image) {
    return new Response("Not found", { status: 404 })
  }
  return new Response(image, {
    headers: { "Content-Type": "image/png" },
  })
}
