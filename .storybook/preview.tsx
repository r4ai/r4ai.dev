import "./preview.css"
import "../src/styles/global.css"
// The site loads these @font-face rules from the root layout (without blocking
// rendering); stories need them too.
import "../src/styles/fonts/udev-gothic.css"

import { withThemeByDataAttribute } from "@storybook/addon-themes"
import type { Component } from "solid-js"
import { themes } from "storybook/theming"
import type { Preview } from "storybook-solidjs-vite"

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    docs: {
      theme: themes.dark,
    },
  },
  decorators: [
    withThemeByDataAttribute({
      themes: {
        light: "light",
        dark: "dark",
      },
      defaultTheme: "light",
      attributeName: "data-color-scheme",
    }),
    (Story: Component) => <Story />,
  ],
}

export default preview
