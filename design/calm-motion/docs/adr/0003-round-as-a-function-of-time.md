# ADR 3: The AI picture is a function of time

**Status:** accepted

**Context.** The loop must go on without a jump.

**Decision.** `drawFlow(time)` works out every light from the time alone and keeps no state. One round is 9.6 s. A light that starts late in a round finishes in the next one, so two rounds are looked at in each frame.

**Why.** The end of a round is by definition its beginning. Any moment can be drawn again and checked.

**Cost.** The times in `flow.ts` depend on each other: the lights must all be in the chip before `LEAVE`, and at the gate before `OPEN`.
