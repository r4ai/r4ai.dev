import type { JSX } from "@solidjs/web"
import type * as pagefindJs from "pagefind-js"
import {
  type Accessor,
  type Component,
  createContext,
  createMemo,
} from "solid-js"

export type PagefindContext = {
  /** Pending until the Pagefind bundle has loaded. */
  pagefind: Accessor<typeof pagefindJs>
}

// Default-less: useContext throws ContextNotFoundError outside a provider.
export const PagefindContext = createContext<PagefindContext>()

export type PagefindProviderProps = {
  children: JSX.Element
}

export const PagefindProvider: Component<PagefindProviderProps> = (props) => {
  const pagefind = createMemo(() => import("pagefind-js"))

  return (
    <PagefindContext value={{ pagefind }}>{props.children}</PagefindContext>
  )
}
