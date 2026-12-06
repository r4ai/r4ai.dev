import type { JSX } from "@solidjs/web"
import type { Component } from "solid-js"

import {
  Tabs,
  TabsContent,
  TabsIndicator,
  TabsList,
  TabsTrigger,
} from "@/components/ui"

/**
 * The post grids are passed in as Astro slots (static HTML) instead of
 * props, so the post icons' SVG markup is not serialized into the island's
 * props a second time.
 */
export type PostListProps = {
  tech?: JSX.Element
  hobby?: JSX.Element
}

export const PostList: Component<PostListProps> = (props) => {
  return (
    <Tabs defaultValue="tech" class="space-y-8">
      <TabsList class="mx-auto max-w-sm">
        <TabsTrigger value="tech">Tech</TabsTrigger>
        <TabsTrigger value="hobby">Hobby</TabsTrigger>
        <TabsIndicator />
      </TabsList>
      <TabsContent value="tech">{props.tech}</TabsContent>
      <TabsContent value="hobby">{props.hobby}</TabsContent>
    </Tabs>
  )
}
