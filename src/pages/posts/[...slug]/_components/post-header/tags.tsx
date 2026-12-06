import type { ComponentProps } from "@solidjs/web"
import { type Component, For, omit } from "solid-js"

import { cn } from "@/lib/utils"

export type TagsProps = ComponentProps<"div"> & {
  tags: string[]
}

export const Tags: Component<TagsProps> = (props) => {
  const rest = omit(props, "tags", "class")

  return (
    <div
      {...rest}
      class={cn(
        "text-muted-foreground mx-auto flex max-w-(--breakpoint-sm) flex-row flex-wrap items-center justify-center gap-2",
        props.class
      )}
    >
      <For each={props.tags}>
        {(tag) => (
          <span class="inline-block rounded-md border px-2 py-1 font-mono text-sm before:content-['#']">
            {tag}
          </span>
        )}
      </For>
    </div>
  )
}
