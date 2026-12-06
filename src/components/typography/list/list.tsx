import type { ComponentProps } from "@solidjs/web"
import { type Component, omit } from "solid-js"

import { cn } from "@/lib/utils"

export type ListProps = ComponentProps<"ul">

export const List: Component<ListProps> = (props) => {
  const rest = omit(props, "class")

  return (
    <ul
      class={cn(
        "group mx-auto max-w-(--breakpoint-md) list-disc pl-6 [&>li]:mt-2",
        props.class
      )}
      {...rest}
    />
  )
}

export type ListItemProps = ComponentProps<"li">

export const ListItem: Component<ListItemProps> = (props) => {
  const rest = omit(props, "class")

  return <li class={cn(props.class)} {...rest} />
}

export type OrderedListPRops = ComponentProps<"ol">

export const OrderedList: Component<OrderedListPRops> = (props) => {
  const rest = omit(props, "class")

  return (
    <ol
      class={cn(
        "mx-auto max-w-(--breakpoint-md) list-decimal pl-6 [&>li]:mt-2",
        props.class
      )}
      {...rest}
    />
  )
}
