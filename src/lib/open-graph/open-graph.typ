// OpenGraph image template (1200x630 px when compiled with --ppi 72).
//
// Input (passed with `typst compile --input images=<json>`): a JSON array of
// `{ "title": string, "variant"?: "page" | "site" }`, rendered one per page.
//   - "page" (default) shows the title with a "r4ai.dev" footer
//   - "site" shows the title alone in a larger size
// Rendering many images in one compilation decodes the background images once.
#let images = json(bytes(sys.inputs.at("images")))

#set page(width: 1200pt, height: 630pt, margin: 0pt, fill: black)
#set text(
  font: "Noto Sans JP",
  weight: "bold",
  fill: rgb("#f9fafb"),
  lang: "ja",
  // Keep titles as written; the automatic CJK/Latin gap changes line breaks.
  cjk-latin-spacing: none,
)
#set par(leading: 0pt)

// Lay lines out like a CSS line box of the given line-height: the font's
// content area (hhea ascender 1.16em + descender 0.288em for Noto Sans JP)
// centered in the line, with no extra gap between lines.
#let css-line-height(line-height, body) = {
  let half-leading = (line-height - 1.16 - 0.288) / 2
  set text(
    top-edge: (1.16 + half-leading) * 1em,
    bottom-edge: -(0.288 + half-leading) * 1em,
  )
  body
}

// Typst has no text-shadow, so approximate a soft shadow with stacked
// translucent strokes behind the text.
#let shadowed(body) = context {
  let glow = range(1, 9).rev().map(i => text(
    fill: rgb(0, 0, 0, 0%),
    stroke: (paint: rgb(0, 0, 0, 7%), thickness: i * 2.5pt, join: "round"),
    body,
  ))
  box({
    for layer in glow { place(top + left, layer) }
    body
  })
}

#for (index, image-spec) in images.enumerate() {
  let title = image-spec.at("title")
  let variant = image-spec.at("variant", default: "page")
  assert(variant in ("page", "site"), message: "unknown variant: " + variant)
  if index > 0 { pagebreak() }

  // Background: the gradient image at 80% opacity on black, plus the stripe accent.
  place(top + left, image("../../assets/imgs/og/bg.png", width: 100%, height: 100%, fit: "cover"))
  place(top + left, rect(width: 100%, height: 100%, fill: rgb(0, 0, 0, 20%)))
  place(top + left, dy: -144pt, image("../../assets/imgs/og/stripe.png", width: 1200pt, height: 900pt, fit: "stretch"))

  if variant == "site" {
    place(left + horizon, dx: 128pt, css-line-height(1, shadowed(text(size: 96pt, title))))
  } else {
    place(left + horizon, dx: 32pt, block(width: 70%, css-line-height(1.375, shadowed(text(size: 72pt, title)))))
    place(
      bottom + right,
      dx: -48pt,
      dy: -48pt,
      css-line-height(1, shadowed(text(size: 60pt, fill: rgb("#e5e7eb"), "r4ai.dev"))),
    )
  }
}
