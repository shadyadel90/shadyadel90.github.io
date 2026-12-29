# Food Delivery: GitHub link

## Scope

Show a GitHub link on the Food Delivery card, pointing to
https://github.com/abdullahashraf-dev/Food-Delivery. The card's text stays the same, including
"Team project". The other cards do not change.

## Sprints

One small change, no sprints.

## Implementation

- `src/data/portfolio.ts`: `githubUrl` is set, and the "once it is public" comment is gone.
- `npm run build:pages` rebuilt the published files: `index.html`, `assets/` and `docs/`.

## Implementation design

No component changed. `Out` in `src/components/Work.tsx` hides a link when its address is empty,
so filling in `githubUrl` is enough. It opens in a new tab, like the other cards' links.

## Implementation plan

1. Set the address.
2. Run `npm ci`, then `npm run build:pages`.
3. Check the built site.
4. Push the branch. Shady tries it before any merge.

## Tests

There is no automated test suite. The built site was compared with `main` in Chromium, at
1440 px and 390 px wide, on both role tabs:

- The Food Delivery GitHub link shows, and a click or tap opens the exact address in a new tab.
  GitHub's reply was replaced with a stand-in page.
- It is the only link added. No other link on the page changed.
- No page errors and no sideways scrolling.
- The new script file matches the old one except for the address.

## Handoff

To try it: check out the branch, run `npm ci`, then `npm run build` and `npm run preview`.
Then run `git restore index.html`, because `npm run build` replaces that file with the source page.
Open the link signed out of GitHub, or in a private window. Merging to `main` publishes the site.

## Analysis gap

The build environment could not reach the team's repository, so nobody has confirmed here that it
opens for a signed-out visitor. That it is public comes from the request. Safari and real phones
were not tested.

## ADR

**Decision:** link to the team's repository, not to a private copy.

**Why:** it is the team's own work, so the link matches "Team project" and credits everyone.
Visitors cannot open a private copy.

**Trade-off:** the team controls that repository. If it is renamed, removed or made private, the
link can break and must be updated here.
