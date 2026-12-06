import type { ComponentProps, JSX } from "@solidjs/web"
import { type Component, NoHydration, omit } from "solid-js"

export type ImageProps = Omit<ComponentProps<"img">, "src"> & {
  src?: string
  children?: JSX.Element
}

const ImageComponent: Component<ImageProps> = (props) => {
  const rest = omit(
    props,
    "children",
    "src",
    "class",
    "width",
    "height",
    "decoding",
    "loading"
  )

  return (
    <picture>
      {props.src && (
        <img
          src={props.src}
          class={props.class}
          decoding={props.decoding ?? "async"}
          loading={props.loading ?? "lazy"}
          {...rest}
        />
      )}
      {props.children}
    </picture>
  )
}

export const Image: Component<ImageProps> = (props) => (
  <NoHydration>
    <ImageComponent {...props} />
  </NoHydration>
)
