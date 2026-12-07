import type { ComponentProps } from "@solidjs/web"
import { omit } from "solid-js"
import { NoHydration } from "solid-js"

import { CodeBlock, Image } from "@/components/mdx-components/astro-components"
import {
  Blockquote,
  Heading,
  InlineCode,
  Link,
  List,
  ListItem,
  OrderedList,
  Paragraph,
  Section,
  Separator,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/typography"
import {
  CalloutBody,
  type CalloutBodyProps,
  CalloutRoot,
  type CalloutRootProps,
  CalloutTitle,
  type CalloutTitleProps,
  EmbedCode,
  EmbedIframe,
  type EmbedIframeProps,
  EmbedTweet,
  type EmbedTweetProps,
  LinkCard,
  OEmbed,
  OEmbedRich,
  type OEmbedRichProps,
  OEmbedVideo,
  type OEmbedVideoProps,
} from "@/components/ui"

const H1 = (props: ComponentProps<"h1">) => <Heading level="h1" {...props} />
const H2 = (props: ComponentProps<"h2">) => <Heading level="h2" {...props} />
const H3 = (props: ComponentProps<"h3">) => <Heading level="h3" {...props} />
const H4 = (props: ComponentProps<"h4">) => <Heading level="h4" {...props} />

export const components = {
  h1: H1,
  h2: H2,
  h3: H3,
  h4: H4,
  p: Paragraph,
  section: Section,
  blockquote: Blockquote,
  ul: List,
  ol: OrderedList,
  li: ListItem,
  "inline-code": InlineCode,
  a: Link,
  img: Image,
  hr: Separator,
  table: Table,
  thead: TableHeader,
  tbody: TableBody,
  tfoot: TableFooter,
  tr: TableRow,
  th: TableHead,
  td: TableCell,
  caption: TableCaption,
  pre: CodeBlock,
  "callout-root": (
    props: Omit<CalloutRootProps, "isFoldable" | "defaultFolded"> & {
      isFoldable: "true" | "false"
      defaultFolded: "true" | "false"
    }
  ) => {
    const rest = omit(props, "isFoldable", "defaultFolded")
    return (
      <CalloutRoot
        isFoldable={props.isFoldable === "true"}
        defaultFolded={props.defaultFolded === "true"}
        {...rest}
      />
    )
  },
  "callout-title": (
    props: Omit<CalloutTitleProps, "isFoldable"> & {
      isFoldable: "true" | "false"
    }
  ) => {
    const rest = omit(props, "isFoldable")
    return <CalloutTitle isFoldable={props.isFoldable === "true"} {...rest} />
  },
  "callout-body": (
    props: Omit<CalloutBodyProps, "isFoldable"> & {
      isFoldable: "true" | "false"
    }
  ) => {
    const rest = omit(props, "isFoldable")
    return <CalloutBody isFoldable={props.isFoldable === "true"} {...rest} />
  },
  "oembed-video": (props: OEmbedVideoProps) => (
    <NoHydration>
      <OEmbedVideo {...props} />
    </NoHydration>
  ),
  "oembed-rich": (props: OEmbedRichProps) => (
    <NoHydration>
      <OEmbedRich {...props} />
    </NoHydration>
  ),
  "embed-iframe": (props: EmbedIframeProps) => (
    <NoHydration>
      <EmbedIframe {...props} />
    </NoHydration>
  ),
  "embed-tweet": (props: EmbedTweetProps) => (
    <NoHydration>
      <EmbedTweet {...props} />
    </NoHydration>
  ),
  "embed-code": EmbedCode,
  "link-card": LinkCard,
  oembed: OEmbed,
}

export {
  Blockquote,
  CodeBlock,
  H1,
  H2,
  H3,
  H4,
  Image,
  InlineCode,
  Link,
  LinkCard,
  List,
  ListItem,
  OEmbed,
  OrderedList,
  Paragraph,
  Section,
  Separator,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
}
