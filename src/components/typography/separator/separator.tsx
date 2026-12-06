import type { ComponentProps } from "@solidjs/web"
import { type Component, omit } from "solid-js"

import { cn } from "@/lib/utils"

export type SeparatorProps = ComponentProps<"hr">

export const Separator: Component<SeparatorProps> = (props) => {
  const rest = omit(props, "class")
  return (
    <hr class={cn("mx-auto max-w-(--breakpoint-md)", props.class)} {...rest} />
  )
}
