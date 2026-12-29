# Tests

All in Chromium on Linux, on the final code.

| Test | Result |
| --- | --- |
| Main against the new page: 390, 768, 1440 px, both tabs, about 500 elements each (place, size, words, style) | 0 differences |
| The same six, pixel by pixel, with the additions hidden | 0 pixels differ |
| Comparison tool: main against main / against a changed copy | Equal / fails, as it should |
| Movement: in view, off screen, hidden tab, "Pause films", reload, "Play films", reduced motion, at 390 and 1440 px | 32 of 32 (before reduced motion was changed to move; not run again) |
| No sideways scrolling at 320, 390, 768, 1440 px; no console errors | 5 of 5 |
| AI picture: no jump between rounds, nothing passes the closed gate, all five wait | 9 of 9 |
| `preview.html` opened from disk: both tabs, films, pictures and CVs work, nothing loaded from outside | Pass |

The sections after the AI picture stand lower by exactly its height with the air above it: 650 px at 390, 446 px at 768, 447.4 px at 1440. Nothing else moved.

**Words over the net:** the worst contrast, calculated for quiet text while a light passes behind it, is 4.9 to 1. AA asks for 4.5.

## Speed

Frames a second in Chromium **without a graphics card**, processor slowed four times:

| | 390 px | 1440 px |
| --- | --- | --- |
| Everything paused | 60 | 60 |
| Background and both films | 31 | 32 |
| Background alone | 39 | 56 |
| AI picture | 55 | 60 |

Without the slowdown the background runs at 60. These are not iPhone numbers.

## Not tested

- A real iPhone, and Safari at all.
- Pixel comparison while things move: it uses reduced motion and hides the additions.
