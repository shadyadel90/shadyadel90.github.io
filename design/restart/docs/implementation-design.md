# Implementation design

## Shared by all three
- Source in `src/opening-<name>.html`: one file with its own CSS and plain JavaScript, no libraries. `build.mjs` puts fonts, pictures, films and sound inside it (`{{asset:path from the repository root}}`). The result, `opening-<name>.html`, opens by itself.
- Words are real HTML. A canvas is a picture: `aria-hidden`, and nothing is only in it.
- Hooks for the tests: `[data-view="product|ios"]` on the two tab buttons (`aria-pressed`), `[data-main]` on the main link, `[data-cv]` on the hero CV links, `[data-voice]` on the story button, `[data-pause]` on the motion button, `#how` on the picture's section.
- `h1` holds the exact headline (or carries it as `aria-label` if its letters are split).
- Links go to `https://shadyadel90.github.io/` (`#projects`, or `?ios#work`), so they work wherever the file is opened.
- Motion stops when it is off screen, when the browser tab is hidden, on the pause button, and when the system asks for reduced motion (also if that changes while the page is open). Reduced motion shows a composed, finished picture, not an empty one.
- Animation is time based, not frame based. Canvas sharpness is capped at 2x. Touch never traps the page scroll (`touch-action: pan-y`).
- Heights use `svh`; edges respect `env(safe-area-inset-*)`. Tap targets are at least 44px.

## The three ideas

| | Drop | Ribbon | Flip |
|---|---|---|---|
| Kind of movement | Weight: things fall, bump, can be thrown | Flow: one endless band in space | Mechanism: a wall of small discs turning over |
| What moves | The real tools and skills, as solid pieces | The real app screens | Dots that make pictures and words |
| Idea to product | A loose pile pulls together into one app icon, then lets go | Screens run past, front and back of one band | An idea's picture turns over into a product's |
| "How I work" | Pieces are laid out, stacked, and stopped at a gate until checked | The band is folded, carries, and is held under a check | An outline, filled in, then wrong dots turned over |
| Colour | Yellow, ink, green, pink, sky | White, deep green, colour from the screens | Burgundy and pale pink |
| Type | Anybody (wide, heavy) | Instrument Sans | Archivo |
