import type { Component } from "solid-js"

export type EmbedTweetProps = {
  /** Canonical post URL. */
  url: string
  id: string
  conversation?: "none"
}

// Matches the widget theme to the site's color scheme before widgets.js
// renders the post. Static code only; no user input is interpolated.
const THEME_SCRIPT = `(() => {
  const quote = document.currentScript?.previousElementSibling
  if (!quote) return
  const dark = document.documentElement.dataset.colorScheme === "dark"
  quote.dataset.theme = dark ? "dark" : "light"
})()`

/**
 * An X (Twitter) post. The markup is built from the post URL only; X's
 * official widgets.js upgrades it to the interactive post, and without
 * JavaScript (or for deleted posts) it stays a link to the post.
 */
export const EmbedTweet: Component<EmbedTweetProps> = (props) => {
  return (
    <div class="mx-auto my-6 flex w-full max-w-(--breakpoint-md) justify-center [&_.twitter-tweet-rendered]:my-0!">
      <blockquote
        class="twitter-tweet bg-muted/25 w-full rounded-lg border px-5 py-4"
        data-dnt="true"
        data-lang="ja"
        data-conversation={props.conversation}
      >
        <a class="underline transition hover:opacity-75" href={props.url}>
          {props.url}
        </a>
      </blockquote>
      {/* eslint-disable-next-line solid/no-innerhtml */}
      <script innerHTML={THEME_SCRIPT} />
      <script
        async
        src="https://platform.twitter.com/widgets.js"
        charset="utf-8"
      />
    </div>
  )
}
