import type { PolymorphicProps } from "@kobalte/core/polymorphic"
import * as TextFieldPrimitive from "@kobalte/core/text-field"
import type { JSX, ValidComponent } from "@solidjs/web"
import type { VoidProps } from "solid-js"
import { omit } from "solid-js"
import type { Merge } from "ts-essentials"

import { cn } from "@/lib/utils"

export type TextAreaProps = VoidProps<
  Merge<
    Omit<TextFieldPrimitive.TextFieldTextAreaProps, "ref">,
    {
      onInput: JSX.EventHandler<HTMLTextAreaElement, InputEvent>
      class?: string
      ref?: HTMLTextAreaElement | ((el: HTMLTextAreaElement) => void)
    }
  >
>

export const TextArea = <T extends ValidComponent = "textarea">(
  props: PolymorphicProps<T, TextAreaProps>
) => {
  const typedProps = props as TextAreaProps
  const rest = omit(typedProps, "class")

  return (
    <TextFieldPrimitive.TextArea
      class={cn(
        "focus-visible:ring-1.5 border-input placeholder:text-muted-foreground focus-visible:ring-ring flex min-h-[60px] w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs transition-shadow focus-visible:outline-hidden disabled:cursor-not-allowed disabled:opacity-50",
        typedProps.class
      )}
      style={{
        "field-sizing": "content",
      }}
      {...rest}
    />
  )
}
