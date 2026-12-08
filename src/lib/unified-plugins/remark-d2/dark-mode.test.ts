import { describe, expect, it } from "vitest"

import { scopeDarkTheme } from "./dark-mode"

describe("scopeDarkTheme", () => {
  it("rewrites the prefers-color-scheme block to the site's selector", () => {
    const css =
      ".a .fill-N1{fill:#000}@media screen and (prefers-color-scheme:dark){.a .fill-N1{fill:#fff}.a .x,.appendix text.text{fill:#eee}} .b{}"
    expect(scopeDarkTheme(css)).toBe(
      '.a .fill-N1{fill:#000}[data-color-scheme="dark"] .a .fill-N1{fill:#fff}[data-color-scheme="dark"] .a .x,[data-color-scheme="dark"] .appendix text.text{fill:#eee} .b{}'
    )
  })

  it("leaves CSS without a dark block untouched", () => {
    expect(scopeDarkTheme(".a{fill:red}")).toBe(".a{fill:red}")
  })

  it("accepts a custom scope", () => {
    expect(
      scopeDarkTheme(
        "@media screen and (prefers-color-scheme: dark){.a{b:c}}",
        ".dark"
      )
    ).toBe(".dark .a{b:c}")
  })
})
