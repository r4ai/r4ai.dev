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
  /** Link to the original file or gist. */
  url: string
  /** `owner/repo` for GitHub, the user for Gist. */
  source: string
  /** Link to the repository or the user's gists. */
  sourceUrl: string
  /**
   * File path for GitHub. For Gist, the file name when a single file is
   * shown, otherwise the description (or the number of files).
   */
  title: string
  /** Gist description, when it adds something beyond the title. */
  description?: string
  /** Branch, tag or (shortened) commit of a GitHub file. */
  ref?: string
  /** Human-readable line range, e.g. `1〜3行目`. */
  lines?: string
  /** Number of files shown from a gist. */
  fileCount?: number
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

/** Shortens a full commit SHA the way GitHub displays it. */
const shortenRef = (ref: string) =>
  /^[\da-f]{40}$/i.test(ref) ? ref.slice(0, 7) : ref

const isSafePath = (parts: string[]) =>
  parts.length >= 2 && parts.every((part) => part !== "" && part !== "..")

/**
 * Matches `https://github.com/{owner}/{repo}/blob/{ref}/{path}`.
 * Returns the raw URL and file info, or `undefined` for other URLs.
 */
const splitBlobPath = (url: URL) => {
  if (url.hostname !== "github.com") return undefined
  const [owner, repo, kind, ...rest] = url.pathname.split("/").slice(1)
  if (kind !== "blob" || !isSafePath(rest)) return undefined
  if (![owner, repo].every((part) => part != null && SEGMENT.test(part))) {
    return undefined
  }
  return { owner: owner as string, repo: repo as string, rest }
}

export const parseGitHubFileUrl = (url: URL) => {
  const blob = splitBlobPath(url)
  if (!blob) return undefined
  const { owner, repo, rest } = blob
  // A ref containing slashes is ambiguous; like most tools, assume the first
  // segment is the ref. The raw URL is the same either way.
  const [ref, ...path] = rest.map((part) => decodeURIComponent(part))
  return {
    rawUrl: `https://raw.githubusercontent.com/${owner}/${repo}/${rest.join("/")}`,
    owner,
    repo,
    ref: shortenRef(ref as string),
    path: path.join("/"),
    filename: path.join("/").split("/").pop() ?? "",
    range: parseLineRange(url.hash),
  }
}

const formatLines = (range: ReturnType<typeof parseLineRange>) => {
  if (!range) return undefined
  return range.start === range.end
    ? `${range.start}行目`
    : `${range.start}〜${range.end}行目`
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
  return {
    provider: "GitHub",
    url: url.href,
    source: `${file.owner}/${file.repo}`,
    sourceUrl: `https://github.com/${file.owner}/${file.repo}`,
    title: file.path,
    ref: file.ref,
    lines: formatLines(file.range),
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

const parseGistMetadata = (value: unknown) => {
  const { files, description } = (value ?? {}) as Record<string, unknown>
  if (!Array.isArray(files) || !files.every((f) => typeof f === "string")) {
    throw new Error("Unexpected gist metadata")
  }
  return {
    files: files as string[],
    description: typeof description === "string" ? description.trim() : "",
  }
}

const fetchGistFile = async (
  gist: { user: string; id: string },
  filename: string,
  { fetcher, signal }: { fetcher: Fetcher; signal: AbortSignal | undefined }
): Promise<CodeSnippet | undefined> => {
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
}

const toGistEmbed = (
  url: URL,
  gist: { user: string; id: string },
  description: string,
  snippets: (CodeSnippet | undefined)[]
): CodeEmbed | undefined => {
  const textSnippets = snippets.filter((snippet) => snippet != null)
  const [first] = textSnippets
  if (!first) return undefined
  const single = textSnippets.length === 1
  const title = single
    ? first.filename
    : description || `${textSnippets.length} ファイル`
  return {
    provider: "Gist",
    url: url.href,
    source: gist.user,
    sourceUrl: `https://gist.github.com/${gist.user}`,
    title,
    description: describesMoreThan(description, title),
    fileCount: textSnippets.length,
    snippets: textSnippets,
  }
}

/** Drops a description that only repeats the title (e.g. `hoge` for `hoge.md`). */
const describesMoreThan = (description: string, title: string) => {
  const stem = title.replace(/\.[^.]+$/, "")
  return description && description !== title && description !== stem
    ? description
    : undefined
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
  const metadata = parseGistMetadata(await response.json())
  const files = metadata.files.filter(
    (filename) => gist.file == null || filename === gist.file
  )
  if (files.length === 0) return undefined

  const snippets = await Promise.all(
    files.map((filename) => fetchGistFile(gist, filename, { fetcher, signal }))
  )
  return toGistEmbed(url, gist, metadata.description, snippets)
}
