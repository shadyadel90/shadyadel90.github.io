// Turns src/opening-*.html into standalone files: every {{asset:path}} becomes a data URI.
// Paths are from the repository root. Usage: node design/restart/build.mjs [drop|ribbon|flip]
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../..");
const types = {
  ".woff2": "font/woff2", ".webp": "image/webp", ".png": "image/png",
  ".mp4": "video/mp4", ".mp3": "audio/mpeg", ".svg": "image/svg+xml",
};
const only = process.argv[2];
for (const file of readdirSync(join(here, "src"))) {
  if (!/^opening-.*\.html$/.test(file) || (only && file !== `opening-${only}.html`)) continue;
  const out = readFileSync(join(here, "src", file), "utf8").replace(/\{\{asset:([^}]+)\}\}/g, (_, path) => {
    const type = types[extname(path)];
    if (!type) throw new Error(`Unknown asset type: ${path}`);
    return `data:${type};base64,${readFileSync(join(root, path)).toString("base64")}`;
  });
  writeFileSync(join(here, file), out);
  console.log(file, Math.round(out.length / 1024) + " KB");
}
