import * as DialogPrimitive from "@kobalte/core/dialog"
import type { PolymorphicProps } from "@kobalte/core/polymorphic"
import type { ComponentProps, ValidComponent } from "@solidjs/web"
import type { ParentProps } from "solid-js"
import { merge, omit } from "solid-js"

import { cn } from "@/lib/utils"

export const Dialog = DialogPrimitive.Root
export const DialogTrigger = DialogPrimitive.Trigger

export type DialogProps = Parameters<typeof Dialog>[0]
export type DialogTriggerProps = Parameters<typeof DialogTrigger>[0]

export type DialogOverlayProps = DialogPrimitive.DialogOverlayProps & {
  class?: string
}

export const DialogOverlay = <T extends ValidComponent = "div">(
  props: PolymorphicProps<T, DialogOverlayProps>
) => {
  const typedProps = props as DialogOverlayProps
  const rest = omit(typedProps, "class")

  return (
    <DialogPrimitive.Overlay
      class={cn(
        "bg-background/80 data-expanded:animate-in data-closed:animate-out data-closed:fade-out-0 data-expanded:fade-in-0 fixed inset-0 z-50 backdrop-blur-xs",
        typedProps.class
      )}
      {...rest}
    />
  )
}

export type DialogContentProps = ParentProps<
  DialogPrimitive.DialogContentProps & {
    class?: string
    closeButton?: boolean
    overlayProps?: DialogOverlayProps
  }
>

export const DialogContent = <T extends ValidComponent = "div">(
  props: PolymorphicProps<T, DialogContentProps>
) => {
  const mergedProps = merge({ closeButton: true }, props as DialogContentProps)
  const rest = omit(
    mergedProps,
    "class",
    "children",
    "closeButton",
    "overlayProps"
  )

  return (
    <DialogPrimitive.Portal>
      <DialogOverlay {...mergedProps.overlayProps} />
      <div class="fixed inset-0 z-50 flex items-center justify-center">
        <DialogPrimitive.Content
          class={cn(
            "data-[closed]:slide-out-to-top-48/100 data-[expanded]:slide-in-from-top-48/100 bg-background data-expanded:animate-in data-closed:animate-out data-closed:fade-out-0 data-expanded:fade-in-0 data-closed:zoom-out-95 data-expanded:zoom-in-95 data-closed:slide-out-to-left-1/2 data-expanded:slide-in-from-left-1/2 fixed top-[50%] left-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border p-6 shadow-lg duration-200 sm:rounded-lg md:w-full",
            mergedProps.class
          )}
          {...rest}
        >
          {mergedProps.children}
          {mergedProps.closeButton && (
            <DialogPrimitive.CloseButton class="transition-(box-shadow opacity) focus:ring-1.5 ring-offset-background focus:ring-ring absolute top-4 right-4 rounded-sm bg-transparent opacity-70 hover:opacity-100 focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                class="h-4 w-4"
              >
                <path
                  fill="none"
                  stroke="currentColor"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M18 6L6 18M6 6l12 12"
                />
              </svg>
              <span class="sr-only">Close</span>
            </DialogPrimitive.CloseButton>
          )}
        </DialogPrimitive.Content>
      </div>
    </DialogPrimitive.Portal>
  )
}

export type DialogTitleProps = DialogPrimitive.DialogTitleProps & {
  class?: string
}

export const DialogTitle = <T extends ValidComponent = "h2">(
  props: PolymorphicProps<T, DialogTitleProps>
) => {
  const typedProps = props as DialogTitleProps
  const rest = omit(typedProps, "class")

  return (
    <DialogPrimitive.Title
      class={cn("text-foreground text-lg font-semibold", typedProps.class)}
      {...rest}
    />
  )
}

export type DialogDescriptionProps = DialogPrimitive.DialogDescriptionProps & {
  class?: string
}

export const DialogDescription = <T extends ValidComponent = "p">(
  props: PolymorphicProps<T, DialogDescriptionProps>
) => {
  const typedProps = props as DialogDescriptionProps
  const rest = omit(typedProps, "class")

  return (
    <DialogPrimitive.Description
      class={cn("text-muted-foreground text-sm", typedProps.class)}
      {...rest}
    />
  )
}

export type DialogHeaderProps = ComponentProps<"div">

export const DialogHeader = (props: DialogHeaderProps) => {
  const rest = omit(props, "class")
  return (
    <div
      class={cn(
        "flex flex-col space-y-2 text-center sm:text-left",
        props.class
      )}
      {...rest}
    />
  )
}

export type DialogFooterProps = ComponentProps<"div">

export const DialogFooter = (props: DialogFooterProps) => {
  const rest = omit(props, "class")
  return (
    <div
      class={cn(
        "flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2",
        props.class
      )}
      {...rest}
    />
  )
}
