import { execFile } from "node:child_process"
import { mkdtemp, readFile, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import { promisify } from "node:util"

const execFileAsync = promisify(execFile)

export type OpenGraphImageVariant = "page" | "site"

export type OpenGraphImageSpec = {
  title: string
  /**
   * - `page`: the title with a "r4ai.dev" footer (default)
   * - `site`: the title alone in a larger size
   */
  variant?: OpenGraphImageVariant
}

// Paths are relative to the project root, where Astro runs.
const TEMPLATE_PATH = "src/lib/open-graph/open-graph.typ"
const FONT_DIR = "src/assets/fonts/noto-sans-jp/static"

/**
 * Render OpenGraph images (1200x630 PNG) with the Typst CLI.
 *
 * All images are rendered by one compilation, one page each, so the large
 * background images are decoded once and pages are rasterized in parallel.
 * The specs are passed as a single command-line argument, which Linux caps at
 * 128 KiB: plenty for this site's titles.
 */
export const renderOpenGraphImages = async (
  specs: readonly OpenGraphImageSpec[]
): Promise<Uint8Array<ArrayBuffer>[]> => {
  if (specs.length === 0) return []

  const outDir = await mkdtemp(path.join(tmpdir(), "open-graph-"))
  try {
    await execFileAsync("typst", [
      "compile",
      "--root",
      ".",
      "--ignore-system-fonts",
      "--font-path",
      FONT_DIR,
      // 1pt = 1px, so the 1200pt x 630pt page becomes a 1200x630 image.
      "--ppi",
      "72",
      "--input",
      `images=${JSON.stringify(specs)}`,
      TEMPLATE_PATH,
      // {0p}: page number zero-padded to the digits of the page count.
      path.join(outDir, "{0p}.png"),
    ]).catch((error: unknown) => {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") {
        throw new Error(
          "The typst CLI was not found. Run `mise install` to install it.",
          { cause: error }
        )
      }
      throw error
    })

    const digits = String(specs.length).length
    return await Promise.all(
      specs.map(async (_, index) => {
        const page = String(index + 1).padStart(digits, "0")
        return new Uint8Array(await readFile(path.join(outDir, `${page}.png`)))
      })
    )
  } finally {
    await rm(outDir, { recursive: true, force: true })
  }
}
