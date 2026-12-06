import type { ComponentProps } from "@solidjs/web"
import type { MarkdownHeading } from "astro"
import {
  type Component,
  createMemo,
  createSignal,
  For,
  omit,
  onSettled,
  type Setter,
} from "solid-js"
import { tv } from "tailwind-variants"

const tableOfContents = tv({
  slots: {
    root: "w-full border p-4 rounded-lg space-y-2 max-h-none overflow-visible lg:max-h-[calc(100vh-10rem)] lg:overflow-y-auto",
    heading: "font-bold",
    list: "list-none",
    listItem:
      "block w-full wrap-break-word text-muted-foreground hover:text-accent-foreground transition data-[active=true]:text-accent-foreground data-[active=true]:font-bold",
  },
  variants: {
    depth: {
      1: {
        listItem: "pl-0",
      },
      2: {
        listItem: "pl-4",
      },
      3: {
        listItem: "pl-8",
      },
      4: {
        listItem: "pl-12",
      },
      5: {
        listItem: "pl-12",
      },
      6: {
        listItem: "pl-12",
      },
    },
  },
})

export type TableOfContentsProps = ComponentProps<"div"> & {
  headings: MarkdownHeading[]
  class?: string
}

export const TableOfContents: Component<TableOfContentsProps> = (props) => {
  const rest = omit(props, "headings", "class")
  const { root, heading, list, listItem } = tableOfContents()

  const [activeId, setActiveId] = createSignal<string | null>(null)

  const minDepth = createMemo(() =>
    Math.min(...props.headings.map((heading) => heading.depth))
  )

  onSettled(() => initIntersectionObserver(setActiveId))

  return (
    <div class={root({ class: props.class })} {...rest}>
      <div class={heading()}>目次</div>
      <ul class={list()}>
        <For each={props.headings}>
          {(heading) => (
            <li>
              <a
                id={`toc-${heading.slug}`}
                href={`#${heading.slug}`}
                class={listItem({
                  depth: validateDepth(minDepth(), heading.depth),
                })}
                data-active={activeId() === heading.slug ? "true" : "false"}
              >
                {heading.text}
              </a>
            </li>
          )}
        </For>
      </ul>
    </div>
  )
}

const validateDepth = (minDepth: number, depth: number) =>
  Math.max(1, Math.min(6, depth - minDepth + 1)) as 1 | 2 | 3 | 4 | 5 | 6

const initIntersectionObserver = (setActiveId: Setter<string | null>) => {
  let previousActiveElement: Element | null = null
  const observer = new IntersectionObserver((entries) => {
    const entry = entries.reduce((acc, cur) =>
      cur.intersectionRatio > acc.intersectionRatio ? cur : acc
    )
    if (entry.intersectionRatio <= 0) return

    const id = entry.target.getAttribute("id")
    const currentActiveElement = document.getElementById(`toc-${id}`)

    // This should never happen
    if (!currentActiveElement) {
      console.error(`Element with id ${id} not found in the table of contents`)
      return
    }

    // First active element
    if (
      !previousActiveElement ||
      !(previousActiveElement instanceof HTMLElement)
    ) {
      setActiveId(id)
      previousActiveElement = currentActiveElement
      return
    }

    setActiveId(id)
    previousActiveElement = currentActiveElement
  })

  document
    .querySelectorAll("h1[id], h2[id], h3[id], h4[id], h5[id], h6[id]")
    .forEach((element) => {
      observer.observe(element)
    })

  return () => observer.disconnect()
}
