# ADR 5: The preview is one file built apart from the site

**Status:** accepted

**Context.** The page must be tried before anything goes live, without a server. `npm run build` rewrites the published `index.html`.

**Decision.** `tools/build-preview.mjs` builds from `index.source.html` into a temporary folder and puts scripts, styles, fonts, pictures, films, sound and CVs into one HTML file. The site's own source is not changed for it.

**Why.** Nothing that is live can change by accident.

**Cost.** The file is large, and it lives in the repository until it is no longer needed.
