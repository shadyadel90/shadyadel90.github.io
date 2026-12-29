# Implementation plan

1. Build main untouched and keep it as the reference.
2. Write `useMotion`: the only place that decides whether a picture may move.
3. In parallel:
   - the background, as the last child of `.hero`, so that `.hero > div:first-child` and `.hero + .band` still match;
   - the AI picture, as a new block after the existing panel;
   - the tools, first tested as main against main (must be equal) and main against a changed copy (must fail).
4. Compare with main at 390, 768 and 1440 px, both tabs.
5. Check pausing, hiding, scrolling away and reduced motion.
6. Build the preview file and open it from disk with the network off.
7. Stop. Shady tries it and decides.

## Risks seen at the start

| Risk | Answer |
| --- | --- |
| A canvas as wide as the window makes the page scroll sideways | Width measured without the scroll bar; checked at four widths |
| A stacking context on `.hero` would put the small voice player under later sections | None is made |
| Long phone hero makes a very large canvas | Sharpness capped at 2 |
| The first measurement makes the page jump | Measured before the first paint |
| `npm run build` rewrites the published `index.html` | The tools build from `index.source.html` and never touch it |
