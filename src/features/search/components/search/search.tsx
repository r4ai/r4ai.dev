import type { ComponentProps, JSX } from "@solidjs/web"
import type {
  PagefindSearchFragment,
  PagefindSearchResult,
  search,
} from "pagefind-js"
import {
  type Component,
  createEffect,
  createMemo,
  For,
  Loading,
  omit,
  type ParentComponent,
} from "solid-js"

import { Kbd } from "@/components/typography"
import { Skeleton } from "@/components/ui"
import {
  PagefindProvider,
  SearchProvider,
  usePagefind,
  useSearch,
} from "@/features/search"
import { cn } from "@/lib/utils"
import IconFileText from "~icons/lucide/file-text"
import IconSearch from "~icons/lucide/search"

export type SearchProps = ComponentProps<"div"> & {
  resultTransformer?: SearchResultProps["resultTransformer"]
  resultsTransformer?: SearchResultsProps["resultsTransformer"]
}

export const Search: Component<SearchProps> = (props) => {
  const rest = omit(props, "class", "resultTransformer", "resultsTransformer")

  return (
    <Loading>
      <PagefindProvider>
        <SearchProvider>
          <div class={cn("flex h-full flex-col", props.class)} {...rest}>
            <SearchInput />
            <Loading fallback={<LoadingSearchResults />}>
              <SearchResults
                resultTransformer={props.resultTransformer}
                resultsTransformer={props.resultsTransformer}
              />
            </Loading>
            <SearchFooter />
          </div>
        </SearchProvider>
      </PagefindProvider>
    </Loading>
  )
}

const SearchInput: Component = () => {
  const {
    query,
    setQuery,
    activeIndex,
    incrementActiveIndex,
    decrementActiveIndex,
    resultRefs,
  } = useSearch()
  const handleKeyDown = (e: KeyboardEvent) => {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault()
        incrementActiveIndex()
        resultRefs().at(activeIndex())?.scrollIntoView({ block: "nearest" })
        break
      case "ArrowUp":
        e.preventDefault()
        decrementActiveIndex()
        resultRefs().at(activeIndex())?.scrollIntoView({ block: "nearest" })
        break
    }
  }

  const handleSubmit = (e: SubmitEvent) => {
    e.preventDefault()
    resultRefs().at(activeIndex())?.click()
  }

  return (
    <form
      class="flex flex-row items-center gap-3 border-b p-4"
      onSubmit={handleSubmit}
    >
      <IconSearch class="size-5" />
      <input
        tabindex={0}
        type="text"
        class="w-full bg-transparent outline-hidden"
        placeholder="Search..."
        value={query()}
        onInput={(e) => setQuery(e.currentTarget.value)}
        onKeyDown={handleKeyDown}
      />
    </form>
  )
}

const LoadingSearchResults: Component = () => (
  <ol class="p-2">
    {Array.from({ length: 5 }, () => (
      <LoadingSearchResult />
    ))}
  </ol>
)

type SearchResultsProps = {
  resultTransformer?: SearchResultProps["resultTransformer"]
  resultsTransformer?: (
    results: Awaited<ReturnType<typeof search>> | undefined
  ) =>
    | Promise<PagefindSearchResult[] | undefined>
    | (PagefindSearchResult[] | undefined)
}

const SearchResults: Component<SearchResultsProps> = (props) => {
  const { pagefind } = usePagefind()
  const { query, resultRefs, setActiveIndex, setResultRefs } = useSearch()

  const searchResults = createMemo(async () => {
    // Read every tracked source before the first await.
    const currentQuery = query()
    const transform = props.resultsTransformer
    const searchResults = await pagefind().search(currentQuery, {})
    return transform ? await transform(searchResults) : searchResults?.results
  })

  // Reset keyboard navigation whenever a new result set lands. Track the
  // array itself: a new query with the same number of hits must still reset.
  createEffect(
    () => searchResults(),
    (results) => {
      setResultRefs(
        Array.from<HTMLAnchorElement | undefined>({
          length: results?.length ?? 0,
        }).fill(undefined)
      )
      setActiveIndex(0)
    }
  )

  // Ref callbacks run while rendering, where Solid 2 forbids signal writes,
  // so fill the slot of the array the effect above allocated.
  const setResultRef = (index: number) => (el: HTMLAnchorElement) => {
    resultRefs()[index] = el
  }

  return (
    <ol class="overflow-auto p-2">
      {query().length === 0 ? (
        <FallbackNoQuery />
      ) : (
        <For each={searchResults()} fallback={<FallbackNoResults />}>
          {(result, index) => (
            <Loading fallback={<LoadingSearchResult />}>
              <SearchResult
                index={index()}
                result={result}
                ref={setResultRef(index())}
                resultTransformer={props.resultTransformer}
              />
            </Loading>
          )}
        </For>
      )}
    </ol>
  )
}

const FallbackNoQuery: Component = () => (
  <LoadingPresenter>Type to search...</LoadingPresenter>
)

const FallbackNoResults: Component = () => (
  <LoadingPresenter>No results found</LoadingPresenter>
)

const LoadingSearchResult: Component = () => (
  <SearchResultPresenter
    icon={<Skeleton class="m-0.5 h-5 w-5" />}
    title={<Skeleton class="h-4 w-2/3" />}
    excerpt={<Skeleton class="h-4 w-full" />}
  />
)

type SearchResultProps = Omit<ComponentProps<"a">, "href" | "title"> & {
  index: number
  result: PagefindSearchResult
  resultTransformer?: (
    data: PagefindSearchResult
  ) => Promise<PagefindSearchFragment> | PagefindSearchFragment
}

const SearchResult: Component<SearchResultProps> = (props) => {
  const rest = omit(props, "index", "result", "resultTransformer")

  const { activeIndex, setActiveIndex } = useSearch()

  const result = createMemo(() =>
    props.resultTransformer
      ? props.resultTransformer(props.result)
      : props.result.data()
  )

  return (
    <SearchResultPresenter
      class={cn(activeIndex() === props.index && "bg-muted")}
      href={result()?.raw_url}
      icon={<IconFileText class="m-0.5 size-5" />}
      title={result()?.meta["title"]}
      excerpt={result()?.excerpt}
      onFocus={() => setActiveIndex(props.index)}
      onMouseEnter={() => setActiveIndex(props.index)}
      {...rest}
    />
  )
}

type SearchResultPresenterProps = Omit<
  ComponentProps<"a">,
  "href" | "title"
> & {
  href?: string
  icon?: JSX.Element
  title?: JSX.Element
  excerpt?: JSX.Element
}

const SearchResultPresenter: Component<SearchResultPresenterProps> = (
  props
) => {
  const rest = omit(props, "class", "href", "icon", "title", "excerpt")
  return (
    <li>
      <a
        class={cn(
          "flex flex-row gap-1.5 rounded-lg p-2 outline-hidden",
          props.class
        )}
        href={props.href}
        {...rest}
      >
        <div>{props.icon}</div>
        <div class="flex grow flex-col gap-y-1">
          <p class="font-bold">{props.title}</p>
          {typeof props.excerpt === "string" ? (
            <p
              class={cn(
                "text-muted-foreground text-sm",
                "[&_mark]:bg-transparent [&_mark]:font-bold [&_mark]:text-blue-500 dark:[&_mark]:text-lime-300"
              )}
              // eslint-disable-next-line solid/no-innerhtml
              innerHTML={props.excerpt}
            />
          ) : (
            props.excerpt
          )}
        </div>
      </a>
    </li>
  )
}

const SearchFooter: Component = () => {
  return (
    <div class="flex flex-row justify-between border-t px-4 py-3">
      <ul class="text-muted-foreground flex flex-row gap-4 text-sm">
        <li>
          <Kbd class="text-xs">Enter</Kbd> to select
        </li>
        <li>
          <Kbd class="mr-1 text-xs">↑</Kbd>
          <Kbd class="text-xs">↓</Kbd> to navigate
        </li>
        <li>
          <Kbd class="text-xs">Esc</Kbd> to close
        </li>
      </ul>
      <div class="text-muted-foreground text-sm">
        Search by{" "}
        <a href="https://pagefind.app/" class="hover:underline">
          Pagefind
        </a>
      </div>
    </div>
  )
}

const LoadingPresenter: ParentComponent = (props) => (
  <div class="flex flex-col items-center">
    <p class="text-muted-foreground my-8">{props.children}</p>
  </div>
)
