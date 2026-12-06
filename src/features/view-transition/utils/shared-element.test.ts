// @vitest-environment happy-dom
import { beforeEach, describe, expect, test } from "vitest"

import {
  applySharedElementNames,
  clearSharedElementNames,
  findSharedElements,
  normalizePath,
} from "./shared-element"

const BASE = "https://r4ai.dev/posts"

describe("normalizePath", () => {
  test("strips origin, query, hash and trailing slashes", () => {
    expect(normalizePath("https://r4ai.dev/posts/foo/?a=1#h", BASE)).toBe(
      "/posts/foo"
    )
    expect(normalizePath("/posts/foo", BASE)).toBe("/posts/foo")
    expect(normalizePath("https://r4ai.dev/", BASE)).toBe("/")
  })
})

describe("shared element names", () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <a data-view-transition-href="/posts/foo">
        <svg data-view-transition-name="post-icon-foo"></svg>
        <h3 data-view-transition-name="post-title-foo">Foo</h3>
      </a>
      <a data-view-transition-href="/posts/bar">
        <h3 data-view-transition-name="post-title-bar">Bar</h3>
      </a>
    `
  })

  test("finds only the elements inside the link to the given url", () => {
    const elements = findSharedElements(
      document,
      "https://r4ai.dev/posts/foo/",
      BASE
    )
    expect(
      elements.map((e) => e.getAttribute("data-view-transition-name"))
    ).toEqual(["post-icon-foo", "post-title-foo"])
  })

  test("returns nothing for unrelated urls", () => {
    expect(findSharedElements(document, "/projects", BASE)).toEqual([])
  })

  test("applies and clears the declared names", () => {
    const elements = findSharedElements(document, "/posts/foo", BASE)
    applySharedElementNames(elements, true)
    expect(elements.map((e) => e.style.viewTransitionName)).toEqual([
      "post-icon-foo",
      "post-title-foo",
    ])

    clearSharedElementNames(document)
    expect(elements.map((e) => e.style.viewTransitionName)).toEqual(["", ""])
  })
})
