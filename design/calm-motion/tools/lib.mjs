// Shared by the tools in this folder. Nothing here writes into the project itself.
import { createServer } from "node:http";
import { createReadStream, existsSync, renameSync, statSync } from "node:fs";
import { execSync } from "node:child_process";
import { createRequire } from "node:module";
import { dirname, extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const require = createRequire(join(root, "package.json"));

/** Playwright is not one of the site's packages: it comes from the machine. */
export function playwright() {
  try {
    return require("playwright");
  } catch {
    return require(join(execSync("npm root -g").toString().trim(), "playwright"));
  }
}

export const types = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
  ".mp3": "audio/mpeg",
  ".pdf": "application/pdf",
  ".woff2": "font/woff2",
};

/**
 * Builds from index.source.html into `outDir`. `npm run build` is not used,
 * because it writes over the published index.html.
 */
export async function buildPage(outDir, extra = {}) {
  const { build } = await import("vite");
  await build({
    root,
    configFile: join(root, "vite.config.ts"),
    logLevel: "warn",
    ...extra,
    build: {
      outDir,
      emptyOutDir: true,
      rollupOptions: { input: join(root, "index.source.html") },
      ...extra.build,
    },
  });
  renameSync(join(outDir, "index.source.html"), join(outDir, "index.html"));
}

/** A small file server. Films need the Range answers. */
export function serve(dir) {
  const base = resolve(dir);
  const server = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
    const file = join(base, normalize(path === "/" ? "/index.html" : path));
    if (!file.startsWith(base) || !existsSync(file) || !statSync(file).isFile()) {
      res.writeHead(404).end();
      return;
    }
    const { size } = statSync(file);
    const head = {
      "Content-Type": types[extname(file)] ?? "application/octet-stream",
      "Accept-Ranges": "bytes",
    };
    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? "");
    if (range) {
      const start = range[1] === "" ? size - Number(range[2]) : Number(range[1]);
      const end = range[1] === "" || range[2] === "" ? size - 1 : Math.min(Number(range[2]), size - 1);
      if (start < 0 || start > end) {
        res.writeHead(416, { "Content-Range": `bytes */${size}` }).end();
        return;
      }
      res.writeHead(206, {
        ...head,
        "Content-Length": end - start + 1,
        "Content-Range": `bytes ${start}-${end}/${size}`,
      });
      createReadStream(file, { start, end }).pipe(res);
      return;
    }
    res.writeHead(200, { ...head, "Content-Length": size });
    createReadStream(file).pipe(res);
  });
  return new Promise((done) =>
    server.listen(0, "127.0.0.1", () =>
      done({
        url: `http://127.0.0.1:${server.address().port}`,
        close: () => {
          server.closeAllConnections();
          server.close();
        },
      }),
    ),
  );
}

/** A folder is served; an address is used as it is. */
export async function open(target) {
  if (/^https?:/.test(target)) return { url: target.replace(/\/$/, ""), close() {} };
  return serve(target);
}
