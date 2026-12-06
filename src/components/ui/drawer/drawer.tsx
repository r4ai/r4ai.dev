import * as DrawerPrimitive from "@kobalte/core/drawer"
import type { PolymorphicProps } from "@kobalte/core/polymorphic"
import type { ComponentProps, ValidComponent } from "@solidjs/web"
import type { ParentProps } from "solid-js"
import { omit } from "solid-js"

import { cn } from "@/lib/utils"

export type DrawerProps = DrawerPrimitive.DrawerRootProps
export const Drawer = DrawerPrimitive.Root

export type DrawerTriggerProps = DrawerPrimitive.DrawerTriggerProps
export const DrawerTrigger = DrawerPrimitive.Trigger

export type DrawerCloseProps = DrawerPrimitive.DrawerCloseButtonProps
export const DrawerClose = DrawerPrimitive.CloseButton

export type DrawerContentProps = ParentProps<
  DrawerPrimitive.DrawerContentProps & {
    class?: string
  }
>

export const DrawerContent = <T extends ValidComponent = "div">(
  props: PolymorphicProps<T, DrawerContentProps>
) => {
  const typedProps = props as DrawerContentProps
  const rest = omit(typedProps, "class", "children")

  return (
    <DrawerPrimitive.Portal>
      {/* The overlay's opacity follows the drawer's open percentage. */}
      <DrawerPrimitive.Overlay class="bg-background/80 fixed inset-0 z-50 data-transitioning:transition-opacity data-transitioning:duration-200" />
      <DrawerPrimitive.Content
        class={cn(
          "bg-background fixed inset-x-0 bottom-0 z-50 mt-24 flex h-auto flex-col rounded-t-xl border after:absolute after:inset-x-0 after:top-full after:h-[50%] after:bg-inherit data-transitioning:transition-transform data-transitioning:duration-200 md:select-none",
          typedProps.class
        )}
        {...rest}
      >
        <div class="bg-muted mx-auto mt-4 h-2 w-[100px] rounded-full" />
        {typedProps.children}
      </DrawerPrimitive.Content>
    </DrawerPrimitive.Portal>
  )
}

export type DrawerHeaderProps = ComponentProps<"div">

export const DrawerHeader = (props: DrawerHeaderProps) => {
  const rest = omit(props, "class")

  return (
    <div
      class={cn("grid gap-1.5 p-4 text-center sm:text-left", props.class)}
      {...rest}
    />
  )
}

export type DrawerFooterProps = ComponentProps<"div">

export const DrawerFooter = (props: DrawerFooterProps) => {
  const rest = omit(props, "class")

  return (
    <div class={cn("mt-auto flex flex-col gap-2 p-4", props.class)} {...rest} />
  )
}

export type DrawerTitleProps = DrawerPrimitive.DrawerTitleProps & {
  class?: string
}

export const DrawerTitle = <T extends ValidComponent = "h2">(
  props: PolymorphicProps<T, DrawerTitleProps>
) => {
  const typedProps = props as DrawerTitleProps
  const rest = omit(typedProps, "class")

  return (
    <DrawerPrimitive.Title
      class={cn(
        "text-lg leading-none font-semibold tracking-tight",
        typedProps.class
      )}
      {...rest}
    />
  )
}

export type DrawerDescriptionProps = DrawerPrimitive.DrawerDescriptionProps & {
  class?: string
}

export const DrawerDescription = <T extends ValidComponent = "p">(
  props: PolymorphicProps<T, DrawerDescriptionProps>
) => {
  const typedProps = props as DrawerDescriptionProps
  const rest = omit(typedProps, "class")

  return (
    <DrawerPrimitive.Description
      class={cn("text-muted-foreground text-sm", typedProps.class)}
      {...rest}
    />
  )
}
