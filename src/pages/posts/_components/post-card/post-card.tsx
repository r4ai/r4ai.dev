import { format } from "@formkit/tempo"
import { type Component, For } from "solid-js"

import {
  cn,
  postIconTransitionName,
  postTitleTransitionName,
} from "@/lib/utils"

export type PostCardProps = {
  title: string
  /** Used to morph the icon and title into the post page via View Transitions */
  slug?: string
  tags: string[]
  href: string
  /** URL of the icon image */
  icon: string
  alt: string
  publishedAt?: Date
  publishedAtText?: string
  shouldInvert?: boolean
}

export const PostCard: Component<PostCardProps> = (props) => {
  return (
    <a
      href={props.href}
      data-view-transition-href={props.slug ? props.href : undefined}
      class="hover:bg-muted dark:hover:bg-muted/60 flex flex-row gap-4 rounded-xl border p-4 font-mono transition"
    >
      <div class="shrink-0">
        <img
          src={props.icon}
          alt=""
          width={48}
          height={48}
          loading="lazy"
          decoding="async"
          class="size-12"
          data-view-transition-name={
            props.slug ? postIconTransitionName(props.slug) : undefined
          }
        />
      </div>
      <div class="flex grow flex-col gap-1">
        <h3
          class="w-fit text-lg font-semibold"
          data-view-transition-name={
            props.slug ? postTitleTransitionName(props.slug) : undefined
          }
          // eslint-disable-next-line solid/no-innerhtml
          innerHTML={props.title}
        />
        <ul>
          <For each={props.tags}>
            {(tag, index) => (
              <li
                class={cn(
                  "text-muted-foreground inline-block text-sm before:content-['#']",
                  index() < props.tags.length - 1 && "mr-2"
                )}
              >
                {tag}
              </li>
            )}
          </For>
        </ul>
        <div class="text-muted-foreground mt-auto ml-auto pt-1 text-sm">
          {props.publishedAtText ??
            (props.publishedAt ? format(props.publishedAt, "long") : "")}
        </div>
      </div>
    </a>
  )
}
