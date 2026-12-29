# Implementation design

## One clock: `src/lib/useMotion.ts`

It runs a picture only when it is on screen, the tab is visible and "Pause films" is not pressed. Reduced motion does not stop it, as with the films. Otherwise there is no frame loop. The state is on the element as `data-motion`: `on` or `off`.

## Background: `src/lib/net.ts`, `src/components/HeroNet.tsx`

- Three depths. Squares of 6, 7 and 9 px drift at 1.8, 3.6 and 6.5 px a second.
- Each depth is an endless sheet that turns around outside the visible edge, so nothing pops.
- Lines join squares of the same depth; about a third are dashed.
- Five lights at most, 95 px a second, up to three lines in a row. The square they reach glows for about a second.
- **Quiet places:** 24 % strength behind words; none at the phones, their captions and the "Pause films" button. They are measured from the page, again when the tab changes or "Read it instead" opens.
- It fades out over the last 200 px (140 px on a phone).
- The random numbers are fixed, so the still picture is always the same.

## AI picture: `src/lib/flow.ts`, `src/components/AiFlow.tsx`

- A still SVG for lines, boxes and words; a canvas over it for lights, rings and the gate.
- Left to right from 640 px of room, top to bottom under that.
- One round, 9.6 s:

| Seconds | What happens |
| --- | --- |
| 0.3 to 3.5 | Each job sends a light; a ring opens around it |
| 2.1 to 5.3 | They reach the chip, where five small places fill up |
| 5.6 to 8.0 | They leave one by one and wait in a row at the closed gate |
| 8.35 | The person sends a light to the gate |
| 9.15 | The gate opens and the five pass |
| 11.2 | It closes; the next round's first lights are already on their way |

- The words are in `src/data/portfolio.ts` under `withAi.picture`, like all other words on the page.
