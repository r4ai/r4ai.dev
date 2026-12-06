import type { ComponentProps } from "@solidjs/web"
import { type Component, omit } from "solid-js"

import { cn } from "@/lib/utils"

export type LinkProps = ComponentProps<"a">

export const Link: Component<LinkProps> = (props) => {
  const rest = omit(props, "class")
  return (
    <a
      class={cn("underline transition hover:opacity-75", props.class)}
      {...rest}
    />
  )
}
