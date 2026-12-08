import { unified } from "@astrojs/markdown-remark"
import mdx from "@astrojs/mdx"
import solid from "@astrojs/solid-js"
import {
  type Options as RemarkCalloutOptions,
  remarkCallout,
} from "@r4ai/remark-callout"
import remarkEmbed, { type RemarkEmbedOptions } from "@r4ai/remark-embed"
import {
  transformerMetaHighlight,
  transformerMetaWordHighlight,
  transformerNotationDiff,
  transformerNotationHighlight,
  transformerNotationWordHighlight,
} from "@shikijs/transformers"
import tailwindcss from "@tailwindcss/vite"
import { defineConfig } from "astro/config"
import rehypeKatex from "rehype-katex"
import remarkMath from "remark-math"
import { visualizer } from "rollup-plugin-visualizer"
import icons from "unplugin-icons/vite"

import {
  transformerLineNumbers,
  transformerMetaDiff,
  transformerTitle,
} from "./src/lib/shiki-transformers"
import rehypeLazyIframe from "./src/lib/unified-plugins/rehype-lazy-iframe"
import remarkD2 from "./src/lib/unified-plugins/remark-d2"
import remarkEmbeds from "./src/lib/unified-plugins/remark-embeds"
import remarkInlineCode from "./src/lib/unified-plugins/remark-inline-code"
import {
  createLinkCardTransformer,
  loadLinkMetadata,
} from "./src/lib/unified-plugins/remark-link-card"
import remarkMermaid from "./src/lib/unified-plugins/remark-mermaid"
import pagefind from "./src/lib/vite-plugins/vite-plugin-pagefind/index.ts"
import rawTransform from "./src/lib/vite-plugins/vite-plugin-raw-transform/index.ts"

// https://astro.build/config
export default defineConfig({
  site: "https://r4ai.dev",
  prefetch: true,
  compressHTML: true,
  build: {
    // Inline all CSS into the HTML: it is small once compressed, and removing
    // render-blocking stylesheet requests speeds up FCP / LCP.
    inlineStylesheets: "always",
  },
  image: {
    // Generate `srcset` / `sizes` for every <Image /> so browsers download a
    // variant that matches the rendered size instead of the original.
    layout: "constrained",
  },
  integrations: [mdx(), solid()],
  redirects: {
    "/posts/raw/[...slug]": "/posts/[...slug].mdx",
    "/posts/[...slug]/raw": "/posts/[...slug].mdx",
  },
  vite: {
    resolve: {
      noExternal: [/^@formisch\//, /^@kobalte\//, /^solid-(?!js(?:\/|$))/],
    },
    plugins: [
      tailwindcss(),
      pagefind(),
      rawTransform(),
      icons({ compiler: "solid" }),
      process.env.ANALYZE === "true" &&
        visualizer({
          emitFile: true,
          filename: "stats.html",
        }),
    ],
  },
  markdown: {
    processor: unified({
      remarkPlugins: [
        // ```mermaid / ```d2 blocks become inline SVG at build time, before
        // Shiki sees them. No client-side JS, no headless browser.
        remarkMermaid,
        remarkD2,
        remarkMath,
        remarkInlineCode,
        // Rich embeds (YouTube, X, GitHub, …) first; any other bare URL falls
        // through to the link card below.
        [remarkEmbeds, { timeoutMs: 10_000 }],
        [
          remarkEmbed,
          {
            transformers: [
              createLinkCardTransformer(
                {
                  timeoutMs: 10_000,
                  timeoutStrategy:
                    process.env.NODE_ENV === "development"
                      ? "per-request"
                      : "shared",
                  tagName: () => "link-card",
                  properties: (og) => ({ og: JSON.stringify(og) }),
                  children: () => [],
                },
                { loadMetadata: loadLinkMetadata }
              ),
            ],
          } satisfies RemarkEmbedOptions,
        ],
        [
          remarkCallout,
          {
            root: (callout) => {
              return {
                tagName: "callout-root",
                properties: {
                  type: callout.type,
                  isFoldable: callout.isFoldable.toString(),
                  defaultFolded: callout.defaultFolded?.toString(),
                },
              }
            },
            title: (callout) => ({
              tagName: "callout-title",
              properties: {
                type: callout.type,
                isFoldable: callout.isFoldable.toString(),
              },
            }),
            body: () => ({
              tagName: "callout-body",
              properties: {},
            }),
          } satisfies RemarkCalloutOptions,
        ],
      ],
      rehypePlugins: [rehypeKatex, rehypeLazyIframe],
      remarkRehype: {
        footnoteLabel: "脚注",
        footnoteLabelTagName: "h2",
        footnoteLabelProperties: {},
      },
    }),
    shikiConfig: {
      themes: {
        light: "github-light",
        dark: "one-dark-pro",
      },
      transformers: [
        transformerMetaDiff(),
        transformerMetaHighlight(),
        transformerMetaWordHighlight(),
        transformerNotationDiff(),
        transformerNotationHighlight(),
        transformerNotationWordHighlight(),
        transformerLineNumbers(),
        transformerTitle(),
      ],
    },
  },
})
