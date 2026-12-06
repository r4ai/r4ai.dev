import type { ComponentProps } from "@solidjs/web"
import { type Component, omit } from "solid-js"

import { cn } from "@/lib/utils"

export type InlineCodeProps = ComponentProps<"code">

export const InlineCode: Component<InlineCodeProps> = (props) => {
  const rest = omit(props, "class")

  return (
    <code
      class={cn(
        "bg-muted mx-1 rounded-md px-[0.3rem] py-[0.2rem] font-mono text-sm",
        props.class
      )}
      {...rest}
    />
  )
}
