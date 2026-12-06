import type { JSX } from "@solidjs/web"
import { type Component, Show } from "solid-js"

import { cn } from "@/lib/utils"
import IconExternalLink from "~icons/lucide/external-link"
import IconFiles from "~icons/lucide/files"
import IconGitBranch from "~icons/lucide/git-branch"
import IconGitCommit from "~icons/lucide/git-commit-horizontal"
import IconGitHub from "~icons/simple-icons/github"

export type EmbedCodeProps = {
  provider: "GitHub" | "Gist"
  /** Link to the original file or gist. */
  url: string
  /** `owner/repo` for GitHub, the user for Gist. */
  source: string
  sourceUrl: string
  /** File path for GitHub, description (or first file) for Gist. */
  title: string
  ref?: string
  lines?: string
  fileCount?: number | string
  children?: JSX.Element
}

const isCommit = (ref: string) => /^[\da-f]{7}$/i.test(ref)

/**
 * Source code from a GitHub file or a Gist, fetched at build time. Modeled
 * on GitHub's own permalink preview: a header naming the repository, file,
 * lines and ref, with the code (rendered by the regular code block, so
 * highlighting and line numbers match the rest of the site) below.
 */
export const EmbedCode: Component<EmbedCodeProps> = (props) => {
  const linkLabel = () =>
    props.provider === "Gist" ? "Gist で開く" : "GitHub で開く"

  return (
    <figure class="bg-background mx-auto my-6 w-full max-w-(--breakpoint-md) overflow-hidden rounded-xl border">
      <figcaption class="bg-muted/50 flex flex-row items-center gap-3 border-b px-4 py-3">
        <IconGitHub class="size-6 shrink-0" aria-hidden="true" />
        <div class="flex min-w-0 flex-1 flex-col gap-0.5">
          <div class="flex min-w-0 flex-row items-baseline gap-1 text-sm">
            <Show when={props.provider === "Gist"}>
              <span class="text-muted-foreground shrink-0 rounded-full border px-1.5 text-xs leading-5">
                Gist
              </span>
            </Show>
            <a
              class="shrink-0 font-semibold hover:underline"
              href={props.sourceUrl}
            >
              {props.source}
            </a>
            <span class="text-muted-foreground shrink-0">/</span>
            <a
              class={cn(
                "truncate hover:underline",
                props.provider === "GitHub" && "font-mono"
              )}
              href={props.url}
              title={props.title}
            >
              {props.title}
            </a>
          </div>
          <div class="text-muted-foreground flex flex-row flex-wrap items-center gap-x-3 text-xs">
            <Show when={props.lines}>
              <span>{props.lines}</span>
            </Show>
            <Show when={props.ref}>
              {(ref) => (
                <span class="inline-flex items-center gap-1">
                  {isCommit(ref()) ? (
                    <IconGitCommit class="size-3.5" aria-label="コミット" />
                  ) : (
                    <IconGitBranch class="size-3.5" aria-label="ブランチ" />
                  )}
                  <code class="font-mono">{ref()}</code>
                </span>
              )}
            </Show>
            <Show when={props.provider === "Gist" && props.fileCount}>
              <span class="inline-flex items-center gap-1">
                <IconFiles class="size-3.5" aria-hidden="true" />
                {props.fileCount} ファイル
              </span>
            </Show>
          </div>
        </div>
        <a
          class="hover:bg-muted bg-background inline-flex shrink-0 flex-row items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition"
          href={props.url}
        >
          <span class="hidden sm:inline">{linkLabel()}</span>
          <IconExternalLink class="size-3.5" aria-label={linkLabel()} />
        </a>
      </figcaption>
      <div class="divide-y [&_[data-code-block]]:max-w-none [&_[data-code-block]]:rounded-none [&_[data-code-block]]:border-0 [&_pre]:max-h-[32rem]">
        {props.children}
      </div>
    </figure>
  )
}
