import type { ComponentProps } from "@solidjs/web"
import { type Component, omit } from "solid-js"

import { cn } from "@/lib/utils"

export type ParagraphProps = ComponentProps<"p">

export const Paragraph: Component<ParagraphProps> = (props) => {
  const rest = omit(props, "class")

  return (
    <p
      class={cn("mx-auto max-w-(--breakpoint-md) leading-7", props.class)}
      {...rest}
    />
  )
}
