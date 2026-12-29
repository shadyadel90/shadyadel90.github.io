# Implementation plan

1. Read the current page and fix the words, links and rules in `scope.md`.
2. Shared base: build script, checks in Chromium and WebKit.
3. Three agents at the same time, one opening each. Each owns one source file, looks at its own screenshots, and pushes as soon as it works.
4. Review the three side by side: words, difference from each other, difference from the rejected designs, quality, phone.
5. Fix, build again, run every check again, push.
6. Stop. Shady picks.

After the pick (not started): move the chosen one into the React page (`src/components/Hero.tsx`, the `WithAi` part of `Work.tsx`, `index.css`), restyle the rest of the page to match, load assets as normal files, test on a real iPhone, remove `design/restart/` or keep it out of the build.
