/**
 * Embeds that show source code: GitHub file permalinks and GitHub Gists.
 * The code is fetched at build time and rendered as regular code blocks, so
 * it gets the site's syntax highlighting and no third-party script runs.
 */

export type CodeSnippet = {
  /** File name shown in the code block title. */
  filename: string
  /** Shiki language id (falls back to plain text when unknown). */
  lang: string
  code: string
  /** First line number to display, when a line range was requested. */
  startLine?: number
}

export type CodeEmbed = {
  provider: "GitHub" | "Gist"
  /** Link to the original page. */
  url: string
  /** Label shown in the embed header. */
  label: string
  snippets: CodeSnippet[]
}

type Fetcher = typeof fetch

const SEGMENT = /^[\w.-]+$/

const BINARY_EXTENSIONS = new Set(
  (
    "png jpg jpeg gif webp avif bmp ico icns tif tiff psd pdf zip gz tgz bz2 " +
    "xz 7z rar jar war exe dll so dylib bin wasm class o a mp3 mp4 m4a mov " +
    "avi mkv webm ogg wav flac ttf otf woff woff2 eot sqlite db"
  ).split(" ")
)

const LANGUAGE_BY_FILENAME: Record<string, string> = {
  dockerfile: "dockerfile",
  makefile: "makefile",
  "cmakelists.txt": "cmake",
  gemfile: "ruby",
  rakefile: "ruby",
  justfile: "just",
}

const extensionOf = (filename: string) => {
  const dot = filename.lastIndexOf(".")
  return dot > 0 ? filename.slice(dot + 1).toLowerCase() : ""
}

export const languageOf = (filename: string) =>
  LANGUAGE_BY_FILENAME[filename.toLowerCase()] ??
  (extensionOf(filename) || "plaintext")

const isBinary = (filename: string, text: string) =>
  BINARY_EXTENSIONS.has(extensionOf(filename)) || text.includes("\u0000")

const fetchText = async (
  url: string,
  fetcher: Fetcher,
  signal?: AbortSignal
) => {
  const response = await fetcher(url, { signal })
  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}: HTTP ${response.status}`)
  }
  return response.text()
}

/** Parses `#L10`, `#L10-L20` or `#L10-20` into a 1-based inclusive range. */
export const parseLineRange = (hash: string) => {
  const match = /^#L(\d+)(?:-L?(\d+))?$/.exec(hash)
  if (!match) return undefined
  const start = Number(match[1])
  const end = match[2] ? Number(match[2]) : start
  if (start < 1 || end < start) return undefined
  return { start, end }
}

const sliceLines = (text: string, range: ReturnType<typeof parseLineRange>) => {
  const lines = text.replace(/\r\n?/g, "\n").replace(/\n$/, "").split("\n")
  if (!range) return { code: lines.join("\n"), startLine: undefined }
  return {
    code: lines.slice(range.start - 1, range.end).join("\n"),
    startLine: range.start,
  }
}

const isSafePath = (parts: string[]) =>
  parts.length >= 2 && parts.every((part) => part !== "" && part !== "..")

/**
 * Matches `https://github.com/{owner}/{repo}/blob/{ref}/{path}`.
 * Returns the raw URL and file info, or `undefined` for other URLs.
 */
export const parseGitHubFileUrl = (url: URL) => {
  if (url.hostname !== "github.com") return undefined
  const [owner = "", repo = "", kind, ...rest] = url.pathname
    .split("/")
    .slice(1)
  const valid = kind === "blob" && [owner, repo].every((s) => SEGMENT.test(s))
  if (!valid || !isSafePath(rest)) return undefined
  const filename = decodeURIComponent(rest.at(-1) ?? "")
  return {
    rawUrl: `https://raw.githubusercontent.com/${owner}/${repo}/${rest.join("/")}`,
    filename,
    // The ref may itself contain slashes, so the label keeps the full path.
    label: `${owner}/${repo}/${decodeURIComponent(rest.join("/"))}`,
    range: parseLineRange(url.hash),
  }
}

export const fetchGitHubFileEmbed = async (
  url: URL,
  { fetcher = fetch, signal }: { fetcher?: Fetcher; signal?: AbortSignal } = {}
): Promise<CodeEmbed | undefined> => {
  const file = parseGitHubFileUrl(url)
  if (!file) return undefined
  const text = await fetchText(file.rawUrl, fetcher, signal)
  if (isBinary(file.filename, text)) return undefined
  const { code, startLine } = sliceLines(text, file.range)
  const range = file.range
    ? `#L${file.range.start}${file.range.end === file.range.start ? "" : `-L${file.range.end}`}`
    : ""
  return {
    provider: "GitHub",
    url: url.href,
    label: `${file.label}${range}`,
    snippets: [
      {
        filename: file.filename,
        lang: languageOf(file.filename),
        code,
        startLine,
      },
    ],
  }
}

/** Matches `https://gist.github.com/{user}/{id}` (optionally `?file=`). */
export const parseGistUrl = (url: URL) => {
  if (url.hostname !== "gist.github.com") return undefined
  const [user, id, ...rest] = url.pathname.split("/").slice(1)
  if (
    !user ||
    !id ||
    !SEGMENT.test(user) ||
    !/^[\da-f]+$/i.test(id) ||
    rest.some(Boolean)
  ) {
    return undefined
  }
  return { user, id, file: url.searchParams.get("file") ?? undefined }
}

const GistMetadata = (value: unknown) => {
  const files = (value as { files?: unknown } | null)?.files
  if (!Array.isArray(files) || !files.every((f) => typeof f === "string")) {
    throw new Error("Unexpected gist metadata")
  }
  return files as string[]
}

export const fetchGistEmbed = async (
  url: URL,
  { fetcher = fetch, signal }: { fetcher?: Fetcher; signal?: AbortSignal } = {}
): Promise<CodeEmbed | undefined> => {
  const gist = parseGistUrl(url)
  if (!gist) return undefined
  const base = `https://gist.github.com/${gist.user}/${gist.id}`
  const response = await fetcher(`${base}.json`, { signal })
  if (!response.ok) {
    throw new Error(`Failed to fetch ${base}.json: HTTP ${response.status}`)
  }
  const files = GistMetadata(await response.json()).filter(
    (filename) => gist.file == null || filename === gist.file
  )
  if (files.length === 0) return undefined

  const snippets = await Promise.all(
    files.map(async (filename) => {
      const text = await fetchText(
        `https://gist.githubusercontent.com/${gist.user}/${gist.id}/raw/${encodeURIComponent(filename)}`,
        fetcher,
        signal
      )
      if (isBinary(filename, text)) return undefined
      return {
        filename,
        lang: languageOf(filename),
        code: sliceLines(text, undefined).code,
      }
    })
  )
  const textSnippets = snippets.filter((snippet) => snippet != null)
  if (textSnippets.length === 0) return undefined
  return {
    provider: "Gist",
    url: url.href,
    label: `${gist.user}/${gist.id}${gist.file ? ` · ${gist.file}` : ""}`,
    snippets: textSnippets,
  }
}
