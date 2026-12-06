import type { JSX } from "@solidjs/web"
import {
  type Accessor,
  type Component,
  createContext,
  createSignal,
  type Setter,
} from "solid-js"

export type SearchContext = {
  query: Accessor<string>
  setQuery: Setter<string>
  resultRefs: Accessor<(HTMLAnchorElement | undefined)[]>
  setResultRefs: Setter<(HTMLAnchorElement | undefined)[]>
  activeIndex: Accessor<number>
  setActiveIndex: Setter<number>
  incrementActiveIndex: () => void
  decrementActiveIndex: () => void
}

// Default-less: useContext throws ContextNotFoundError outside a provider.
export const SearchContext = createContext<SearchContext>()

export type SearchProviderProps = {
  children: JSX.Element
}

export const SearchProvider: Component<SearchProviderProps> = (props) => {
  const [query, setQuery] = createSignal("")
  const [resultRefs, setResultRefs] = createSignal<
    (HTMLAnchorElement | undefined)[]
  >([])
  const [activeIndex, setActiveIndex] = createSignal(0)

  const incrementActiveIndex = () =>
    setActiveIndex((index) =>
      Math.max(Math.min(index + 1, resultRefs().length - 1), 0)
    )
  const decrementActiveIndex = () =>
    setActiveIndex((index) => Math.max(index - 1, 0))

  return (
    <SearchContext
      value={{
        query,
        setQuery,
        resultRefs,
        setResultRefs,
        activeIndex,
        setActiveIndex,
        incrementActiveIndex,
        decrementActiveIndex,
      }}
    >
      {props.children}
    </SearchContext>
  )
}
