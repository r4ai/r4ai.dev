import type { PolymorphicProps } from "@kobalte/core/polymorphic"
import * as TooltipPrimitive from "@kobalte/core/tooltip"
import type { ValidComponent } from "@solidjs/web"
import { type Component, merge, omit } from "solid-js"

import { cn } from "@/lib/utils"

export type TooltipTriggerProps = TooltipPrimitive.TooltipTriggerProps

export const TooltipTrigger = TooltipPrimitive.Trigger

export type TooltipProps = TooltipPrimitive.TooltipRootProps

export const Tooltip: Component<TooltipProps> = (props) => {
  const merged = merge({ gutter: 4 }, props)

  return <TooltipPrimitive.Root {...merged} />
}

export type TooltipContentProps = TooltipPrimitive.TooltipContentProps & {
  class?: string
}

export const TooltipContent = <T extends ValidComponent = "div">(
  props: PolymorphicProps<T, TooltipContentProps>
) => {
  const typedProps = props as TooltipContentProps
  const rest = omit(typedProps, "class")

  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        class={cn(
          "bg-primary text-primary-foreground data-expanded:animate-in data-closed:animate-out data-closed:fade-out-0 data-expanded:fade-in-0 data-closed:zoom-out-95 data-expanded:zoom-in-95 z-50 overflow-hidden rounded-md px-3 py-1.5 text-xs",
          typedProps.class
        )}
        {...rest}
      />
    </TooltipPrimitive.Portal>
  )
}
