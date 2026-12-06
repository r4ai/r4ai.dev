import type { ComponentProps } from "@solidjs/web"
import { type Component, omit } from "solid-js"

import { cn } from "@/lib/utils"

export type SkeletonProps = ComponentProps<"div">

export const Skeleton: Component<SkeletonProps> = (props) => {
  const rest = omit(props, "class")

  return (
    <div
      class={cn("bg-primary/10 animate-pulse rounded-md", props.class)}
      {...rest}
    />
  )
}
