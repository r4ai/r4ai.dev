import type { ComponentProps } from "@solidjs/web"
import { type Component, omit } from "solid-js"

import { cn } from "@/lib/utils"

export type KbdProps = ComponentProps<"kbd">

export const Kbd: Component<KbdProps> = (props) => {
  const rest = omit(props, "class")
  return (
    <kbd
      class={cn(
        "rounded-md border px-[0.3rem] py-[0.2rem] font-mono text-sm font-semibold",
        props.class
      )}
      {...rest}
    />
  )
}
