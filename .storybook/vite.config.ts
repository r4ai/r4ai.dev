import solid from "@solidjs/vite-plugin"
import tailwindcss from "@tailwindcss/vite"
import icons from "unplugin-icons/vite"
import { defineConfig } from "vite"

import pagefind from "../src/lib/vite-plugins/vite-plugin-pagefind/index.ts"
import rawTransform from "../src/lib/vite-plugins/vite-plugin-raw-transform/index.ts"

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
    alias: {
      "@storybook/test": "storybook/test",
    },
  },
  plugins: [
    solid(),
    tailwindcss(),
    pagefind(),
    rawTransform(),
    icons({ compiler: "solid" }),
  ],
})
