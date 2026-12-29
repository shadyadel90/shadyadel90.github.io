// node build.mjs <outDir>: builds the page for checking, without touching the published files.
import { resolve } from "node:path";
import { buildPage } from "../../calm-motion/tools/lib.mjs";

if (!process.argv[2]) throw new Error("Say where to build: node build.mjs <outDir>");
await buildPage(resolve(process.argv[2]));
