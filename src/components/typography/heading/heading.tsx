import type { ComponentProps } from "@solidjs/web"
import { Dynamic } from "@solidjs/web"
import { omit } from "solid-js"
import { tv } from "tailwind-variants"

import { cn } from "@/lib/utils"

type HeadingLevel = "h1" | "h2" | "h3" | "h4"

export type HeadingProps<Level extends HeadingLevel> = ComponentProps<Level> & {
  level: Level
}

export const Heading = <Level extends HeadingLevel>(
  props: HeadingProps<Level>
) => {
  const typedProps = props as HeadingProps<HeadingLevel>
  const rest = omit(typedProps, "level", "class")
  return (
    <Dynamic
      component={typedProps.level}
      class={cn(heading({ level: typedProps.level }), typedProps.class)}
      {...rest}
    />
  )
}

const heading = tv({
  base: "mx-auto max-w-(--breakpoint-md) scroll-m-20 tracking-tight",
  variants: {
    level: {
      h1: "text-4xl font-extrabold lg:text-5xl",
      h2: "border-b pb-2 text-3xl font-semibold not-first:group-data-[margin=true]:mt-10",
      h3: "text-2xl font-semibold not-first:group-data-[margin=true]:mt-8",
      h4: "text-xl font-semibold not-first:group-data-[margin=true]:mt-8",
    },
  },
})
