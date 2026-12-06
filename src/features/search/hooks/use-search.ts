import { useContext } from "solid-js"

import { SearchContext } from "../contexts/search-context"

/**
 * Reads the search context. Throws `ContextNotFoundError` when used outside a
 * `SearchProvider`.
 */
export const useSearch = () => useContext(SearchContext)
