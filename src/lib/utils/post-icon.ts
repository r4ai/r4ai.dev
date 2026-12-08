import { icons } from "@iconify-json/fluent-emoji"

/** Icon used when a post's icon is not in Fluent Emoji */
export const DEFAULT_POST_ICON = "memo"

/** Name of the Fluent Emoji icon shown for a post icon */
export const resolvePostIcon = (icon: string | undefined) =>
  icon && icons.icons[icon] ? icon : DEFAULT_POST_ICON

/** URL of the standalone SVG file of a post icon (see `src/pages/emoji`) */
export const postIconUrl = (icon: string | undefined) =>
  `/emoji/${resolvePostIcon(icon)}.svg`
