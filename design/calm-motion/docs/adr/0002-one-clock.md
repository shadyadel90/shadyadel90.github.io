# ADR 2: One clock decides when anything moves

**Status:** accepted

**Context.** Five things can stop the movement: reduced motion, off screen, hidden tab, "Pause films", and leaving the page.

**Decision.** `useMotion` holds all of them. It reads the existing `auto` value behind "Pause films" and draws only while everything allows it. Its time stands still while it rests.

**Why.** The two pictures cannot disagree, and "Pause films" needed no change. After a rest they go on from the same frame.

**Cost.** A device that saves data starts with films paused, so both pictures are still there until "Play films" is pressed. That matches the films.

**Changed 29 Dec 2026.** Reduced motion no longer stops the movement. The films already start for everyone, and a device with that setting showed moving films beside a still net. "Pause films" is the one control for all of it, and it is remembered.
