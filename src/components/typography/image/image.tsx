import { Polymorphic, type PolymorphicProps } from "@kobalte/core/polymorphic"
import type { ComponentProps, JSX, ValidComponent } from "@solidjs/web"
import { type Component, omit } from "solid-js"

import { cn } from "@/lib/utils"

export type ImageProps = Omit<ComponentProps<"img">, "title"> & {
  title?: JSX.Element
}

export const Image: Component<ImageProps> = (props) => {
  const rest = omit(
    props,
    "class",
    "title",
    "decoding",
    "loading",
    "src",
    "srcset",
    "children"
  )
  return (
    <figure class="grid justify-center space-y-2">
      {(props.src || props.srcset) && (
        <img
          class={cn(
            "mx-auto w-full max-w-(--breakpoint-lg) rounded-lg",
            props.class
          )}
          decoding={props.decoding ?? "async"}
          loading={props.loading ?? "lazy"}
          src={props.src}
          srcset={props.srcset}
          {...rest}
        />
      )}
      {props.children}
      {props.title && (
        <ImageCaption class="max-w-(--breakpoint-md)">
          {props.title}
        </ImageCaption>
      )}
    </figure>
  )
}

export type ImageCaptionProps<T extends ValidComponent = "figcaption"> =
  PolymorphicProps<T> & {
    class?: string
  }

export const ImageCaption = <T extends ValidComponent = "figcaption">(
  props: ImageCaptionProps<T>
) => {
  const rest = omit(props, "class", "as")
  return (
    <Polymorphic
      as={props.as ?? "figcaption"}
      class={cn("text-muted-foreground mx-auto w-fit italic", props.class)}
      {...rest}
    />
  )
}

export type ImagePictureProps<T extends ValidComponent = "picture"> =
  PolymorphicProps<T>

export const ImagePicture = <T extends ValidComponent = "picture">(
  props: ImagePictureProps<T>
) => {
  const rest = omit(props, "as")
  return <Polymorphic as={props.as ?? "picture"} {...rest} />
}

export type ImageSourceProps<T extends ValidComponent = "source"> =
  PolymorphicProps<T>

export const ImageSource = <T extends ValidComponent = "source">(
  props: ImageSourceProps<T>
) => {
  const rest = omit(props, "as")
  return <Polymorphic as={props.as ?? "source"} {...rest} />
}
