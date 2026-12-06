import { useContext } from "solid-js"

import { ColorSchemeContext } from "../contexts/color-scheme-context"

/**
 * Reads the color scheme context. Throws `ContextNotFoundError` when used
 * outside a `ColorSchemeProvider`.
 */
export const useColorScheme = () => useContext(ColorSchemeContext)
