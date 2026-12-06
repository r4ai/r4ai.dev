import type {
  ImageFallbackProps,
  ImageImgProps,
  ImageRootProps,
} from "@kobalte/core/image"
import { Image as ImagePrimitive } from "@kobalte/core/image"
import type { PolymorphicProps } from "@kobalte/core/polymorphic"
import type { JSX, ValidComponent } from "@solidjs/web"
import { omit } from "solid-js"

import { cn } from "@/lib/utils"

export type IconRootProps<T extends ValidComponent = "span"> =
  ImageRootProps<T> & {
    class?: string
  }

export const IconRoot = <T extends ValidComponent = "span">(
  props: PolymorphicProps<T, IconRootProps<T>>
) => {
  const typedProps = props as IconRootProps
  const rest = omit(typedProps, "class")

  return (
    <ImagePrimitive
      class={cn(
        "relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full",
        typedProps.class
      )}
      {...rest}
    />
  )
}

export type IconProps<T extends ValidComponent = "img"> = ImageImgProps<T> & {
  class?: string
  children?: JSX.Element
}

export const Icon = <T extends ValidComponent = "img">(
  props: PolymorphicProps<T, IconProps<T>>
) => {
  const typedProps = props as IconProps
  const rest = omit(typedProps, "class", "children")

  return (
    <>
      {typedProps.children ? (
        <div class={cn("aspect-square h-full w-full", typedProps.class)}>
          {typedProps.children}
        </div>
      ) : (
        <ImagePrimitive.Img
          class={cn("aspect-square h-full w-full", typedProps.class)}
          {...rest}
        />
      )}
    </>
  )
}

export type IconFallbackProps<T extends ValidComponent = "span"> =
  ImageFallbackProps<T> & {
    class?: string
  }

export const IconFallback = <T extends ValidComponent = "span">(
  props: PolymorphicProps<T, IconFallbackProps<T>>
) => {
  const typedProps = props as IconFallbackProps
  const rest = omit(typedProps, "class")

  return (
    <ImagePrimitive.Fallback
      class={cn(
        "bg-muted flex h-full w-full items-center justify-center rounded-full",
        typedProps.class
      )}
      {...rest}
    />
  )
}
