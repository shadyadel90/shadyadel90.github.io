# Tests

All in Chromium on Linux, on the final code.

| Test | Result |
| --- | --- |
| `check.mjs`: 320, 390, 768, 1440 px, both tabs | 254 of 254 |
| `loop.mjs`: the picture's clock at four widths, without a browser | 24 of 24 |
| Type check | Pass |
| Published files, `public/` and the lock file against main | No difference |

`check.mjs` looks at: the words of all five parts, screen reader names and links of the card buttons; "For engineers" with mouse, Enter and Space, and every skill in it; the picture through a full round, gate closed and then open, last box lit; "Pause films" and "Play films"; sideways scroll, also with the list open; console errors. The picture was also watched with reduced motion on, at 390 px (first tab) and 1440 px (iOS tab). An earlier version of the check failed on the old page, as it should.

Looked at by eye: parts or whole pages at all four widths, and the picture at four moments at 320 and 1440 px.

## Page length

Screens 844 px high, first tab / iOS tab:

| Width | Before | After |
| --- | --- | --- |
| 320 | 13.11 / 13.17 | 10.20 / 10.26 |
| **390** | **12.67 / 12.75** | **9.84 / 9.92** |
| 768 | 10.64 / 10.66 | 9.96 / 9.98 |
| 1440 | 6.97 / 6.95 | 6.63 / 6.60 |

## Not tested

- A real iPhone, and Safari or Firefox at all.
- A real screen reader. Only the names it would read were checked.
- A real five-year-old.
- The outside links were compared with the data, not opened.
- `build:pages`, on purpose.
