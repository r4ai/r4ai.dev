// unplugin-icons ships Solid 1 types (`ComponentProps` from "solid-js").
// Its Solid compiler only emits plain JSX, so declare the modules against
// Solid 2's DOM types in @solidjs/web.
declare module "~icons/*" {
  import type { ComponentProps, JSX } from "@solidjs/web"

  const component: (props: ComponentProps<"svg">) => JSX.Element
  export default component
}
