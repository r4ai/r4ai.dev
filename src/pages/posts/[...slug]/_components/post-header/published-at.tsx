import { format } from "@formkit/tempo"
import type { ComponentProps } from "@solidjs/web"
import { type Component, omit } from "solid-js"

import { cn } from "@/lib/utils"
import IconCalendarDays from "~icons/lucide/calendar-days"

export type PublishedAtProps = ComponentProps<"div"> & {
  publishedAt: Date
}

export const PublishedAt: Component<PublishedAtProps> = (props) => {
  const rest = omit(props, "publishedAt", "class")

  return (
    <div {...rest} class={cn("flex flex-row items-center gap-1", props.class)}>
      <IconCalendarDays class="inline-block" />
      <span>{`${format(props.publishedAt, "medium", "ja")} に公開`}</span>
    </div>
  )
}
