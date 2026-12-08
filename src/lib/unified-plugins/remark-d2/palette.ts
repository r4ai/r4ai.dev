import type { ThemeOverrides } from "@d2lang/d2"

/**
 * D2 theme colors mapped onto Tailwind's zinc scale (the site's neutral
 * palette). N* are neutrals (N1 = text … N7 = background), B* the base
 * colors of shapes (B1 = strokes … B6 = lightest fill), AA* / AB* the
 * alternative fills. Text (N1, N2) is ≥ 7:1 and strokes (B1, B2) are
 * ≥ 4.5:1 against the page in both schemes.
 */
export const lightPalette: ThemeOverrides = {
  n1: "#09090b", // zinc-950
  n2: "#52525b", // zinc-600
  n3: "#71717a", // zinc-500
  n4: "#a1a1aa", // zinc-400
  n5: "#d4d4d8", // zinc-300
  n6: "#f4f4f5", // zinc-100
  n7: "#ffffff",
  b1: "#52525b", // zinc-600
  b2: "#52525b", // zinc-600
  b3: "#a1a1aa", // zinc-400
  b4: "#e4e4e7", // zinc-200
  b5: "#f4f4f5", // zinc-100
  b6: "#fafafa", // zinc-50
  aa2: "#52525b",
  aa4: "#e4e4e7",
  aa5: "#f4f4f5",
  ab4: "#e4e4e7",
  ab5: "#f4f4f5",
}

export const darkPalette: ThemeOverrides = {
  n1: "#fafafa", // zinc-50
  n2: "#a1a1aa", // zinc-400
  n3: "#71717a", // zinc-500
  n4: "#52525b", // zinc-600
  n5: "#3f3f46", // zinc-700
  n6: "#27272a", // zinc-800
  n7: "#09090b", // zinc-950
  b1: "#a1a1aa", // zinc-400
  b2: "#a1a1aa", // zinc-400
  b3: "#71717a", // zinc-500
  b4: "#3f3f46", // zinc-700
  b5: "#27272a", // zinc-800
  b6: "#18181b", // zinc-900
  aa2: "#a1a1aa",
  aa4: "#3f3f46",
  aa5: "#27272a",
  ab4: "#3f3f46",
  ab5: "#27272a",
}
