import type { ComponentProps } from "@solidjs/web"
import { type Component, omit } from "solid-js"

import { cn } from "@/lib/utils"
import IconExternalLink from "~icons/lucide/external-link"

export type MdxFileLinkProps = ComponentProps<"div"> & {
  slug: string
}

export const MdxFileLink: Component<MdxFileLinkProps> = (props) => {
  const rest = omit(props, "slug", "class")

  return (
    <div
      {...rest}
      class={cn(
        "text-muted-foreground hover:text-foreground mx-auto flex flex-row gap-1 transition",
        props.class
      )}
    >
      <a
        class="underline hover:cursor-pointer"
        href={`/posts/${props.slug}.mdx`}
      >
        MDXファイル
        <IconExternalLink class="inline-block" />
      </a>
    </div>
  )
}
