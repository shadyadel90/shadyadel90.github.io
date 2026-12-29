// node build-page.mjs <outDir>: the page as it would be published, in a folder of your choice.
import { resolve } from "node:path";
import { buildPage, root } from "./lib.mjs";

const out = process.argv[2] && resolve(process.argv[2]);
if (!out || out === root || root.startsWith(`${out}/`)) {
  console.error("Usage: node build-page.mjs <outDir> (it is emptied first)");
  process.exit(2);
}
await buildPage(out);
console.log(`Built into ${out}`);
