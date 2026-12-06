import type * as hast from "hast"
import type { ShikiTransformer } from "shiki"

import { parseMeta } from "../utils"

export const transformerLineNumbers = (): ShikiTransformer => {
  let startLine: undefined | number = undefined
  let currentLine: undefined | number = undefined

  return {
    code(hast) {
      const meta = parseMeta(this.options.meta?.__raw)
      if (!meta.showLineNumbers) return

      startLine = parseStartLine(meta.startLine)
      currentLine = startLine

      setGutterWidth(this.pre, startLine, hast)

      this.addClassToHast(this.pre, "has-line-numbers")

      for (const line of hast.children) {
        if (
          line.type !== "element" ||
          (hasClass(line, "diff") && hasClass(line, "remove"))
        )
          continue

        line.properties["data-line"] = currentLine
        currentLine += 1
      }

      startLine = undefined
      currentLine = undefined
    },
  }
}

const parseStartLine = (value: unknown) => {
  const line = Number(value ?? 1)
  return Number.isInteger(line) && line >= 1 ? line : 1
}

/** Widens the gutter for code that starts deep into a file. */
const setGutterWidth = (
  pre: hast.Element,
  startLine: number,
  code: hast.Element
) => {
  const lineCount = code.children.filter((c) => c.type === "element").length
  const lastLine = startLine + lineCount - 1
  pre.properties["style"] = [
    pre.properties["style"],
    `--line-number-width: ${String(lastLine).length}ch`,
  ]
    .filter(Boolean)
    .join(";")
}

const hasClass = (hast: hast.Element, className: string) => {
  const classNames = hast.properties?.class
  if (!classNames) return false
  if (Array.isArray(classNames)) return classNames.includes(className)
  return classNames.toString() === className
}
