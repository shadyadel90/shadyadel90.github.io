# ADR 4: The AI picture is laid out for its real width

**Status:** accepted

**Context.** One drawing scaled to fit would have tiny words on a tablet and huge ones on a wide screen.

**Decision.** `layOut(width)` places everything in real pixels. Under 640 px of room it runs from top to bottom, otherwise from left to right. The words are always 16 or 17 px.

**Why.** The labels are readable at every width, from 320 px up.

**Cost.** The drawing appears after the first measurement, which happens before the first paint.
