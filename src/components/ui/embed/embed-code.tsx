import type { JSX } from "@solidjs/web"
import type { Component } from "solid-js"

import IconExternalLink from "~icons/lucide/external-link"
import IconGitHub from "~icons/simple-icons/github"

export type EmbedCodeProps = {
  provider: "GitHub" | "Gist"
  /** Link to the original file or gist. */
  url: string
  /** Label shown in the header, e.g. `owner/repo/ref/path#L1-L3`. */
  label: string
  children?: JSX.Element
}

/**
 * Source code fetched from GitHub or a Gist at build time. The code itself
 * is rendered by the regular code block, so highlighting and line numbers
 * match the rest of the site.
 */
export const EmbedCode: Component<EmbedCodeProps> = (props) => {
  return (
    <figure class="mx-auto my-6 flex w-full max-w-(--breakpoint-md) flex-col gap-2 [&_pre]:max-h-[32rem]">
      {props.children}
      <figcaption class="text-muted-foreground flex min-w-0 flex-row items-center gap-2 px-1 text-sm">
        <IconGitHub class="size-3.5 shrink-0" />
        <a
          class="truncate underline-offset-2 hover:underline"
          href={props.url}
          title={props.label}
        >
          {props.provider === "Gist" ? "Gist: " : ""}
          {props.label}
        </a>
        <IconExternalLink class="size-3.5 shrink-0" />
      </figcaption>
    </figure>
  )
}
