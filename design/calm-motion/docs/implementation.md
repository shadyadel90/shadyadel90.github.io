# Implementation

| File | What |
| --- | --- |
| `src/lib/useMotion.ts` | New. The shared clock |
| `src/lib/net.ts` | New. The net: squares, lines, lights |
| `src/components/HeroNet.tsx`, `hero-net.css` | New. Its canvas and the quiet places |
| `src/lib/flow.ts` | New. Places, times and drawing of the AI picture |
| `src/components/AiFlow.tsx`, `ai-flow.css` | New. The still drawing and its canvas |
| `src/components/Hero.tsx` | One import, and `<HeroNet />` last in the section |
| `src/components/Work.tsx` | One import, and the picture after the existing panel |
| `src/data/portfolio.ts` | `withAi.picture`: the labels and the description for screen readers |

`src/index.css`, `package.json`, the published `index.html`, `assets/` and `docs/` are the same as on main.

## Tools, in `design/calm-motion/tools/`

```bash
npm ci
node design/calm-motion/tools/build-page.mjs <folder>        # the page, away from the published files
node design/calm-motion/tools/compare.mjs <main> <new>       # two built folders
node design/calm-motion/tools/behaviour.mjs <folder>         # pause, hide, scroll, reduced motion
node design/calm-motion/tools/loop.mjs                       # timing of the AI picture
node design/calm-motion/tools/build-preview.mjs              # writes and checks preview.html
```

`compare` and `behaviour` need Playwright, which is not in `package.json`. `loop` needs Node 22.18 or later.
