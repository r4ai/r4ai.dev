import type { PolymorphicProps } from "@kobalte/core/polymorphic"
import type {
  TabsContentProps as TabsPrimitiveContentProps,
  TabsIndicatorProps as TabsPrimitiveIndicatorProps,
  TabsListProps as TabsPrimitiveListProps,
  TabsRootProps as TabsPrimitiveRootProps,
  TabsTriggerProps as TabsPrimitiveTriggerProps,
} from "@kobalte/core/tabs"
import { Tabs as TabsPrimitive } from "@kobalte/core/tabs"
import type { ValidComponent } from "@solidjs/web"
import type { VoidProps } from "solid-js"
import { omit } from "solid-js"
import { tv, type VariantProps } from "tailwind-variants"

import { cn } from "@/lib/utils"

export type TabsProps<T extends ValidComponent = "div"> = PolymorphicProps<
  T,
  TabsPrimitiveRootProps & {
    class?: string
  }
>

export const Tabs = <T extends ValidComponent = "div">(props: TabsProps<T>) => {
  const typedProps = props as TabsProps
  const rest = omit(typedProps, "class")

  return (
    <TabsPrimitive
      class={cn("w-full data-[orientation=vertical]:flex", typedProps.class)}
      {...rest}
    />
  )
}

export type TabsListProps<T extends ValidComponent = "div"> = PolymorphicProps<
  T,
  TabsPrimitiveListProps & {
    class?: string
  }
>

export const TabsList = <T extends ValidComponent = "div">(
  props: TabsListProps<T>
) => {
  const typedProps = props as TabsListProps
  const rest = omit(typedProps, "class")

  return (
    <TabsPrimitive.List
      class={cn(
        "bg-muted text-muted-foreground relative flex w-full rounded-lg p-1 data-[orientation=horizontal]:items-center data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
        typedProps.class
      )}
      {...rest}
    />
  )
}

export type TabsContentProps<T extends ValidComponent = "div"> =
  PolymorphicProps<
    T,
    TabsPrimitiveContentProps & {
      class?: string
    }
  >

export const TabsContent = <T extends ValidComponent = "div">(
  props: TabsContentProps<T>
) => {
  const typedProps = props as TabsContentProps
  const rest = omit(typedProps, "class")

  return (
    <TabsPrimitive.Content
      class={cn(
        "focus-visible:ring-ring focus-visible:ring-offset-background transition-shadow duration-200 focus-visible:ring-[1.5px] focus-visible:ring-offset-2 focus-visible:outline-hidden data-[orientation=horizontal]:mt-2 data-[orientation=vertical]:ml-2",
        typedProps.class
      )}
      {...rest}
    />
  )
}

export type TabsTriggerProps<T extends ValidComponent = "button"> =
  PolymorphicProps<
    T,
    TabsPrimitiveTriggerProps & {
      class?: string
    }
  >

export const TabsTrigger = <T extends ValidComponent = "button">(
  props: TabsTriggerProps<T>
) => {
  const typedProps = props as TabsTriggerProps
  const rest = omit(typedProps, "class")

  return (
    <TabsPrimitive.Trigger
      class={cn(
        "peer data-selected:text-foreground relative z-10 inline-flex h-7 w-full items-center justify-center rounded-md px-3 py-1 text-sm font-medium whitespace-nowrap outline-hidden transition-colors disabled:pointer-events-none disabled:opacity-50",
        typedProps.class
      )}
      {...rest}
    />
  )
}

const tabsIndicatorVariants = tv({
  base: "absolute transition-all duration-200 outline-hidden",
  variants: {
    variant: {
      block:
        "data-[orientation=horizontal]:bottom-1 data-[orientation=horizontal]:left-0 data-[orientation=vertical]:right-1 data-[orientation=vertical]:top-0 data-[orientation=horizontal]:h-[calc(100%-0.5rem)] data-[orientation=vertical]:w-[calc(100%-0.5rem)] bg-background shadow-sm rounded-md peer-focus-visible:ring-[1.5px] peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background peer-focus-visible:outline-hidden",
      underline:
        "data-[orientation=horizontal]:-bottom-px data-[orientation=horizontal]:left-0 data-[orientation=vertical]:-right-px data-[orientation=vertical]:top-0 data-[orientation=horizontal]:h-[2px] data-[orientation=vertical]:w-[2px] bg-primary",
    },
  },
  defaultVariants: {
    variant: "block",
  },
})

export type TabsIndicatorProps<T extends ValidComponent = "div"> =
  PolymorphicProps<
    T,
    VoidProps<
      TabsPrimitiveIndicatorProps &
        VariantProps<typeof tabsIndicatorVariants> & {
          class?: string
        }
    >
  >

export const TabsIndicator = <T extends ValidComponent = "div">(
  props: PolymorphicProps<T, TabsIndicatorProps<T>>
) => {
  const typedProps = props as TabsIndicatorProps
  const rest = omit(typedProps, "class", "variant")

  return (
    <TabsPrimitive.Indicator
      class={cn(
        tabsIndicatorVariants({ variant: typedProps.variant }),
        typedProps.class
      )}
      {...rest}
    />
  )
}
