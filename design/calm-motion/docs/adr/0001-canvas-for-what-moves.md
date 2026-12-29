# ADR 1: Canvas for what moves, SVG for what stands still

**Status:** accepted

**Context.** Both pictures must be smooth on an iPhone, with no new library. The AI picture also needs sharp labels in the page's font.

**Decision.** The background is one canvas. The AI picture is an SVG that never changes after layout, with a canvas over it for lights, rings and the gate.

**Why.** An SVG with many moving parts makes Safari repaint the drawing each frame. A still SVG costs nothing, keeps the words sharp, and gives screen readers a description.

**Cost.** Two layers must share one set of coordinates. `flow.ts` holds it for both.
