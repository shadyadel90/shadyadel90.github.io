# ADR 4: Work stays on its own branch

Status: accepted, 29 December 2026

**Context.** The live site is built from `main`. Shady tries the openings before anything is merged.

**Decision.** Work is on `claude/festive-meitner-qxof7t`, in `design/restart/` only, pushed as each opening works. No pull request.

**Consequences.** The live site cannot change from this work. Merging the branch as it is would also put these files in the public repository's root, so the unpicked ones should be removed first.
