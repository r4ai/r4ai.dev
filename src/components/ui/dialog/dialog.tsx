import * as DialogPrimitive from "@kobalte/core/dialog"
import type { PolymorphicProps } from "@kobalte/core/polymorphic"
import type { ComponentProps, ValidComponent } from "@solidjs/web"
import type { ParentProps } from "solid-js"
import { createContext, createSignal, merge, omit, useContext } from "solid-js"

import { cn } from "@/lib/utils"

export const DialogTrigger = DialogPrimitive.Trigger

export type DialogProps = Parameters<typeof DialogPrimitive.Root>[0]
export type DialogTriggerProps = Parameters<typeof DialogTrigger>[0]

type DialogState = "open" | "closing"

type DialogAnimationContextValue = {
  state: () => DialogState
  registerAnimatedElement: (el: HTMLElement) => unknown
}

const DialogAnimationContext =
  createContext<DialogAnimationContextValue | null>(null)

/**
 * Kobalte's Dialog unmounts its content as soon as it closes, so exit
 * animations never get a chance to play. This wrapper keeps the dialog open
 * while the overlay and content run their exit animation (`data-state="closing"`)
 * and only then closes it for real.
 */
export const Dialog = (props: DialogProps) => {
  const rest = omit(props, "open", "defaultOpen", "onOpenChange")
  const [uncontrolledOpen, setUncontrolledOpen] = createSignal(
    props.defaultOpen ?? false
  )
  const [closing, setClosing] = createSignal(false)
  const animatedElements = new Set<HTMLElement>()
  let closeRequest = 0

  const isOpen = () => props.open ?? uncontrolledOpen()

  const commitOpenChange = (open: boolean) => {
    setUncontrolledOpen(open)
    props.onOpenChange?.(open)
    if (open) {
      setClosing(false)
    } else {
      // Keep `data-state="closing"` until the content has been unmounted, so the
      // enter animation does not restart for a frame right before it disappears.
      requestAnimationFrame(() => setClosing(false))
    }
  }

  const handleOpenChange = (open: boolean) => {
    if (open) {
      closeRequest++
      commitOpenChange(true)
      return
    }
    if (closing()) return

    const request = ++closeRequest
    setClosing(true)
    // Wait for the `data-state="closing"` attribute to reach the DOM so the
    // exit animations have started, then close once they have all finished.
    requestAnimationFrame(() => {
      for (const el of animatedElements) {
        if (!el.isConnected) animatedElements.delete(el)
      }
      const animations = [...animatedElements].flatMap((el) =>
        el.getAnimations()
      )
      void Promise.allSettled(animations.map((a) => a.finished)).then(() => {
        if (request === closeRequest) commitOpenChange(false)
      })
    })
  }

  const context: DialogAnimationContextValue = {
    state: () => (closing() ? "closing" : "open"),
    registerAnimatedElement: (el) => animatedElements.add(el),
  }

  return (
    <DialogAnimationContext value={context}>
      <DialogPrimitive.Root
        open={isOpen()}
        onOpenChange={handleOpenChange}
        {...rest}
      />
    </DialogAnimationContext>
  )
}

const useDialogAnimation = () => useContext(DialogAnimationContext)

export type DialogOverlayProps = DialogPrimitive.DialogOverlayProps & {
  class?: string
}

export const DialogOverlay = <T extends ValidComponent = "div">(
  props: PolymorphicProps<T, DialogOverlayProps>
) => {
  const typedProps = props as DialogOverlayProps
  const rest = omit(typedProps, "class")
  const animation = useDialogAnimation()

  return (
    <DialogPrimitive.Overlay
      ref={(el: HTMLElement) => animation?.registerAnimatedElement(el)}
      data-state={animation?.state()}
      class={cn(
        "bg-background/80 data-[state=open]:animate-in data-[state=closing]:animate-out data-[state=closing]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 backdrop-blur-xs [animation-duration:200ms] data-[state=closing]:[animation-fill-mode:forwards]",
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
  const animation = useDialogAnimation()

  return (
    <DialogPrimitive.Portal>
      <DialogOverlay {...mergedProps.overlayProps} />
      <div class="fixed inset-0 z-50 flex items-center justify-center">
        <DialogPrimitive.Content
          ref={(el: HTMLElement) => animation?.registerAnimatedElement(el)}
          data-state={animation?.state()}
          class={cn(
            // `translate-*` uses the CSS `translate` property, which is independent
            // of the `transform` animated by `animate-in` / `animate-out`, so the
            // centering offset must not be compensated in the keyframes.
            "bg-background data-[state=open]:animate-in data-[state=closing]:animate-out data-[state=closing]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closing]:zoom-out-95 data-[state=open]:zoom-in-95 fixed top-[50%] left-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border p-6 shadow-lg [animation-duration:200ms] data-[state=closing]:[animation-fill-mode:forwards] sm:rounded-lg md:w-full",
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
