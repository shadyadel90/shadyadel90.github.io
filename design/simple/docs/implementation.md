# What was built

| Item | Files |
| --- | --- |
| AI picture | `src/lib/flow.ts` (places, clock, drawing), `src/components/AiFlow.tsx`, `ai-flow.css`, `withAi` in `src/data/portfolio.ts` |
| Speed number | `figures` in `portfolio.ts`; `Figures.tsx` does not count up to 1, because it would show "0 second" |
| Buttons | `src/components/Work.tsx`; the visible word and the screen reader name come from one label |
| Skills | new `src/components/Skills.tsx`, used in `Work.tsx` (computer) and `Me.tsx` (phone) |
| Length | `about` and `experience` in `portfolio.ts`; one block for screens under 760 px in `src/index.css` |

Two things that only "A bit about me" said moved into "Where I've worked": "It taught me to stay calm and own the result" and "I help others find their next step". "Location: Egypt" left the list, because the first screen and the jobs say it.
