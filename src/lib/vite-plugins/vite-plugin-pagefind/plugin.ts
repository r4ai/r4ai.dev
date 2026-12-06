import { existsSync } from "node:fs"
import * as path from "node:path"

import type { Plugin, ResolvedConfig } from "vite"

export type PagefindPluginOptions = {
  /**
   * Path to a directory of static HTML files.
   * For example, `solid-start` with static server preset generates static HTML files in `.output/public`.
   * @default "dist"
   */
  site: string
}

export const defaultPagefindPluginOptions = {
  site: "dist",
} as const satisfies PagefindPluginOptions

const resolvedVirtualModuleId = "\0pagefind-js"

export const pagefindPlugin = (
  options: PagefindPluginOptions = defaultPagefindPluginOptions
): Plugin => {
  let config: ResolvedConfig
  let isBuild: boolean
  const pagefindJsPath = () =>
    path.resolve(config.root, options.site, "pagefind/pagefind.js")
  return {
    name: "pagefind-js",
    config(_, { command }) {
      isBuild = command === "build"
      return {
        build: {
          rollupOptions: {
            external: "/pagefind/pagefind.js",
          },
        },
      }
    },
    configResolved(resolvedConfig) {
      config = resolvedConfig
    },
    // `pagefind-js` resolves to a virtual module that re-exports the Pagefind
    // bundle. The `\0` prefix keeps other plugins (such as the Solid plugin,
    // which emits dynamically imported `.js` modules as lazy chunks) from
    // treating the external bundle as a source file.
    resolveId(id) {
      if (id === "pagefind-js") return resolvedVirtualModuleId
      return undefined
    },
    load(id) {
      if (id !== resolvedVirtualModuleId) return undefined
      const source = isBuild ? "/pagefind/pagefind.js" : pagefindJsPath()
      return `export * from ${JSON.stringify(source)}`
    },
    configureServer() {
      if (!existsSync(pagefindJsPath())) {
        console.warn(
          `pagefind output directory "${path.join(options.site, "pagefind")}" does not exist. Please run \`bun run build\` before running \`bun run dev\`. Otherwise, Pagefind will not work.`
        )
      }
    },
  }
}
