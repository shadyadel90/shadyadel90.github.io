# ADR 2: Standalone files, no libraries

Status: accepted, 29 December 2026

**Context.** The files must open on an iPhone and on a computer without publishing anything.

**Decision.** Source with `{{asset:...}}` marks, and a small build script that puts fonts, pictures, films and sound inside one HTML file. Plain JavaScript, canvas and WebGL.

**Consequences.** One file can be sent and opened, and nothing loads from the network. The files are large (sound alone is about 0.9 MB inside). On the real site these assets go back to normal files, loaded when needed.
