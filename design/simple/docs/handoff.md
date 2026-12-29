# Handoff

**Branch:** `claude/quirky-euler-jwk7uf`, from main at `1643450`. Not merged, not published.

## Try it

`npm ci --ignore-scripts`, then `npx vite` and open `/index.source.html`. Do not use `npm run dev` for a look: it writes over the published `index.html`.

## Check it

```
node design/simple/tools/build.mjs /tmp/page
node design/simple/tools/loop.mjs
node design/simple/tools/check.mjs /tmp/page
node design/simple/tools/length.mjs /tmp/page
```

They need Playwright on the machine. `design/calm-motion/tools/loop.mjs` checked the old picture and no longer fits.

## Change it

| What | Where |
| --- | --- |
| Words of the picture | `withAi.picture` in `src/data/portfolio.ts` |
| Its speed | "the clock" in `src/lib/flow.ts`, then run `loop.mjs` |
| Air on phones | "A phone" in `src/index.css` |

## To go live

Look at it on a real iPhone first. Then merge, run `npm run build:pages`, and push.
