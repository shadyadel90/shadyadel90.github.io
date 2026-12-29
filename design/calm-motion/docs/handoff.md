# Handoff

**Branch:** `claude/ecstatic-albattani-oup5mz`, from main at `4f866b6`. Nothing is merged or published.

## Try it

Download `design/calm-motion/preview.html` (22 MB) and open it. Everything is inside; it needs no internet.

1. Watch the first screen. Is the net quiet enough, or too quiet?
2. Scroll to "AI helps me build. The decisions are mine." and watch one round, about ten seconds.
3. Press "Pause films": both stop. Press again: they go on.
4. Open the other tab.
5. Do the same on an iPhone. This is the one important test that is missing.

## Tune

| To change | Where |
| --- | --- |
| How bright the net is | `DEPTHS`, `square` and `link`, in `src/lib/net.ts` |
| How fast it drifts | `DEPTHS`, `speed` |
| How many lights | `PULSES` |
| How quiet behind words | `0.24` in `src/components/HeroNet.tsx` |
| Speed of the AI picture | The times under "the clock" in `src/lib/flow.ts`; then run `tools/loop.mjs` |
| Words in the AI picture | `withAi.picture` in `src/data/portfolio.ts` |

After a change, build the preview again with `node design/calm-motion/tools/build-preview.mjs`.

## To go live

Merge the branch, then run `npm run build:pages` and push, as the README says. Consider removing `preview.html` first: it is 22 MB, and on `main` it would be served with the site.
