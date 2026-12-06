import type { PolymorphicProps } from "@kobalte/core/polymorphic"
import * as TextFieldPrimitive from "@kobalte/core/text-field"
import type { JSX, ValidComponent } from "@solidjs/web"
import type { VoidProps } from "solid-js"
import { omit } from "solid-js"
import { tv } from "tailwind-variants"
import type { Merge } from "ts-essentials"

import { cn } from "@/lib/utils"

export type TextFieldRootProps = TextFieldPrimitive.TextFieldRootProps & {
  class?: string
}

export const TextFieldRoot = <T extends ValidComponent = "div">(
  props: PolymorphicProps<T, TextFieldRootProps>
) => {
  const typedProps = props as TextFieldRootProps
  const rest = omit(typedProps, "class")

  return (
    <TextFieldPrimitive.Root
      class={cn("[&>*+*]:mt-2", typedProps.class)}
      {...rest}
    />
  )
}

const textfieldLabel = tv({
  base: "text-sm data-disabled:cursor-not-allowed data-disabled:opacity-70 font-medium",
  variants: {
    label: {
      true: "data-invalid:text-destructive",
    },
    error: {
      true: "text-destructive",
    },
    description: {
      true: "font-normal text-muted-foreground",
    },
  },
  defaultVariants: {
    label: true,
  },
})

export type TextFieldLabelProps = TextFieldPrimitive.TextFieldLabelProps & {
  class?: string
}

export const TextFieldLabel = <T extends ValidComponent = "label">(
  props: PolymorphicProps<T, TextFieldLabelProps>
) => {
  const typedProps = props as TextFieldLabelProps
  const rest = omit(typedProps, "class")

  return (
    <TextFieldPrimitive.Label
      class={cn(textfieldLabel(), typedProps.class)}
      {...rest}
    />
  )
}

export type TextFieldErrorMessageProps =
  TextFieldPrimitive.TextFieldErrorMessageProps & {
    class?: string
  }

export const TextFieldErrorMessage = <T extends ValidComponent = "div">(
  props: PolymorphicProps<T, TextFieldErrorMessageProps>
) => {
  const typedProps = props as TextFieldErrorMessageProps
  const rest = omit(typedProps, "class")

  return (
    <TextFieldPrimitive.ErrorMessage
      class={cn(textfieldLabel({ error: true }), typedProps.class)}
      {...rest}
    />
  )
}

export type TextFieldDescriptionProps =
  TextFieldPrimitive.TextFieldDescriptionProps & {
    class?: string
  }

export const TextFieldDescription = <T extends ValidComponent = "div">(
  props: PolymorphicProps<T, TextFieldDescriptionProps>
) => {
  const typedProps = props as TextFieldDescriptionProps
  const rest = omit(typedProps, "class")

  return (
    <TextFieldPrimitive.Description
      class={cn(textfieldLabel({ description: true }), typedProps.class)}
      {...rest}
    />
  )
}

export type TextFieldProps = VoidProps<
  Merge<
    TextFieldPrimitive.TextFieldInputProps<HTMLInputElement>,
    {
      onInput?: JSX.EventHandler<HTMLInputElement, InputEvent>
      class?: string
    }
  >
>

export const TextField = <T extends ValidComponent = "input">(
  props: PolymorphicProps<T, TextFieldProps>
) => {
  const typedProps = props as TextFieldProps
  const rest = omit(typedProps, "class")

  return (
    <TextFieldPrimitive.Input
      class={cn(
        "focus-visible:ring-1.5 border-input placeholder:text-muted-foreground focus-visible:ring-ring flex h-9 w-full rounded-md border bg-transparent px-3 py-1 text-sm shadow-xs transition-shadow file:border-0 file:bg-transparent file:text-sm file:font-medium focus-visible:outline-hidden disabled:cursor-not-allowed disabled:opacity-50",
        typedProps.class
      )}
      {...rest}
    />
  )
}
