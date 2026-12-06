import { describe, expect, it } from "vitest"

import {
  postIconTransitionName,
  postTitleTransitionName,
  toViewTransitionName,
} from "./view-transition"

const CUSTOM_IDENT = /^[a-zA-Z_][a-zA-Z0-9_-]*$/

describe("toViewTransitionName", () => {
  it("keeps ASCII alphanumerics and hyphens", () => {
    expect(toViewTransitionName("post", "hello-world-2024")).toBe(
      "post-hello-world-2024"
    )
  })

  it("escapes slashes, underscores and non-ASCII characters", () => {
    expect(toViewTransitionName("post", "a/b_c")).toBe("post-a_2f_b_5f_c")
    expect(toViewTransitionName("post", "日本")).toBe("post-_65e5__672c_")
  })

  it("does not collide for keys that differ only in escaped characters", () => {
    expect(toViewTransitionName("p", "a/b")).not.toBe(
      toViewTransitionName("p", "a_2f_b")
    )
  })

  it("always produces a valid custom-ident", () => {
    for (const key of ["", "2024/01/post", "emoji 🎉", "a.b:c"]) {
      expect(toViewTransitionName("post-title", key)).toMatch(CUSTOM_IDENT)
    }
  })

  it("provides distinct names for post icon and title", () => {
    expect(postIconTransitionName("x")).toBe("post-icon-x")
    expect(postTitleTransitionName("x")).toBe("post-title-x")
  })
})
