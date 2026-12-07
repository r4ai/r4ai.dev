import type { JSX } from "@solidjs/web"
import { type Component, Show } from "solid-js"

import { cn } from "@/lib/utils"
import IconExternalLink from "~icons/lucide/external-link"
import IconFileCode from "~icons/lucide/file-code"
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
  /** File path for GitHub; file name (single file) or description for Gist. */
  title: string
  /** Gist description, when it adds something beyond the title. */
  description?: string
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
  const fileCount = () => Number(props.fileCount ?? 1)
  // A GitHub file, or a gist showing a single file: the title is a file name.
  const isFile = () => props.provider === "GitHub" || fileCount() === 1
  const linkLabel = () =>
    props.provider === "Gist" ? "Gist で開く" : "GitHub で開く"

  return (
    <figure class="bg-background mx-auto my-6 w-full max-w-(--breakpoint-md) overflow-hidden rounded-xl border">
      <figcaption class="bg-muted/50 flex flex-row items-center gap-3 border-b px-4 py-3">
        <IconGitHub class="size-6 shrink-0" aria-hidden="true" />
        <div class="flex min-w-0 flex-1 flex-col gap-0.5">
          <div class="flex min-w-0 flex-row items-baseline gap-1 text-sm leading-5">
            <a
              class="shrink-0 font-semibold hover:underline"
              href={props.sourceUrl}
            >
              {props.source}
            </a>
            <span class="text-muted-foreground shrink-0">/</span>
            <a
              class={cn("truncate hover:underline", isFile() && "font-mono")}
              href={props.url}
              title={props.title}
            >
              {props.title}
            </a>
          </div>
          <div class="text-muted-foreground flex min-w-0 flex-row items-center gap-x-3 text-xs leading-5 [&>*]:inline-flex [&>*]:shrink-0 [&>*]:items-center [&>*]:gap-1">
            <Show when={props.provider === "Gist"}>
              <span>
                <IconFileCode class="size-3.5" aria-hidden="true" />
                Gist
              </span>
            </Show>
            <Show when={props.lines}>
              <span>{props.lines}</span>
            </Show>
            <Show when={props.ref}>
              {(ref) => (
                <span>
                  {isCommit(ref()) ? (
                    <IconGitCommit class="size-3.5" aria-label="コミット" />
                  ) : (
                    <IconGitBranch class="size-3.5" aria-label="ブランチ" />
                  )}
                  <code class="font-mono">{ref()}</code>
                </span>
              )}
            </Show>
            <Show when={fileCount() > 1}>
              <span>
                <IconFiles class="size-3.5" aria-hidden="true" />
                {fileCount()} ファイル
              </span>
            </Show>
            <Show when={props.description}>
              <span class="min-w-0 shrink! truncate">{props.description}</span>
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
