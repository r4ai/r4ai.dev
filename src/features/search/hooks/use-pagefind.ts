import { useContext } from "solid-js"

import { PagefindContext } from "../contexts/pagefind-context"

/**
 * Reads the Pagefind context. Throws `ContextNotFoundError` when used outside
 * a `PagefindProvider`.
 */
export const usePagefind = () => useContext(PagefindContext)
