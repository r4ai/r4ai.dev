import type { ComponentProps } from "@solidjs/web"
import { type Component, omit } from "solid-js"

import { cn } from "@/lib/utils"

export type SectionProps = ComponentProps<"section"> & {
  level: "0" | "1" | "2" | "3" | "4" | "5" | "6"
}

export const Section: Component<SectionProps> = (props) => {
  const rest = omit(props, "class", "level")
  return (
    <section
      class={cn("group space-y-6", props.class)}
      data-heading-level={parseInt(props.level) > 0 ? props.level : undefined}
      {...rest}
    />
  )
}
