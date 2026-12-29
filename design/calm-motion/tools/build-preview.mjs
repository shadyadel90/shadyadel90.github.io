// node build-preview.mjs [file]: the whole page as one file that opens with a double click.
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, extname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { buildPage, playwright, root, types } from "./lib.mjs";

const target = resolve(process.argv[2] ?? join(root, "design/calm-motion/preview.html"));
const base64 = (path) => readFileSync(path).toString("base64");

/** Every file under public/ that the page's content names. */
function usedFiles() {
  const words = readFileSync(join(root, "src/data/portfolio.ts"), "utf8");
  const used = new Set();
  for (const [, text] of words.matchAll(/"([^"\n]+)"/g)) {
    // A clip is written without its ending and comes in two sizes.
    for (const name of [text, `${text}.mp4`, `${text}-small.mp4`]) {
      if (extname(name) !== "" && existsSync(join(root, "public", name))) used.add(name);
    }
  }
  return [...used];
}

/** The page asks one function for its files; here that function answers from this document. */
const fromThisDocument = {
  name: "files-from-this-document",
  enforce: "pre",
  transform(code, id) {
    if (!id.split("?")[0].endsWith("/src/lib/asset.ts")) return null;
    return {
      code: `export function asset(path) { return window.__file(path.replace(/^\\/+/, "")); }`,
      map: null,
    };
  },
};

// Films play from blob addresses, because Safari does not reliably play a film in a data address.
const opener = `
(function () {
  var made = {};
  window.__missing = [];
  window.__file = function (name) {
    if (made[name]) return made[name];
    var el = document.querySelector('script[data-file="' + name + '"]');
    if (!el) { window.__missing.push(name); return ""; }
    var text = atob(el.textContent), bytes = new Uint8Array(text.length);
    for (var i = 0; i < text.length; i++) bytes[i] = text.charCodeAt(i);
    el.textContent = "";
    return (made[name] = URL.createObjectURL(new Blob([bytes], { type: el.dataset.type })));
  };
})();`;

const temp = mkdtempSync(join(tmpdir(), "calm-preview-"));
let html;
const files = usedFiles();
try {
  await buildPage(temp, {
    base: "/",
    publicDir: false,
    plugins: [fromThisDocument],
    build: { assetsInlineLimit: () => true, cssCodeSplit: false, modulePreload: false },
  });
  // The favicon is put into its link below.
  const built = readdirSync(join(temp, "assets")).filter((name) => !name.startsWith("favicon"));
  const js = built.filter((name) => name.endsWith(".js"));
  const css = built.filter((name) => name.endsWith(".css"));
  if (js.length !== 1 || css.length !== 1 || built.length !== 2) {
    throw new Error(`Expected one script and one style sheet, got: ${built.join(", ")}`);
  }
  // The sequences that would end or confuse an inline script.
  const code = readFileSync(join(temp, "assets", js[0]), "utf8")
    .replace(/<\/(script)/gi, "<\\/$1")
    .replaceAll("<!--", "<\\!--");
  const style = readFileSync(join(temp, "assets", css[0]), "utf8");
  if (/<\/style/i.test(style)) throw new Error("The style sheet would end its own element");
  const embedded = files
    .map(
      (name) =>
        `<script type="text/plain" data-file="${name}" data-type="${types[extname(name)]}">${base64(join(root, "public", name))}</script>`,
    )
    .join("\n");

  // Functions as replacements: the code is full of "$".
  html = readFileSync(join(temp, "index.html"), "utf8")
    .replace(/<script type="module"[^>]*><\/script>\s*/, () => "")
    .replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${style}</style>`)
    .replace(
      /href="[^"]*favicon[^"]*\.svg"/,
      () => `href="data:image/svg+xml;base64,${base64(join(root, "public/favicon.svg"))}"`,
    )
    .replace(
      "</body>",
      () => `${embedded}\n<script>${opener}</script>\n<script type="module">${code}</script>\n  </body>`,
    );
} finally {
  rmSync(temp, { recursive: true, force: true });
}
writeFileSync(target, html);

const size = Buffer.byteLength(html) / 1e6;
console.log(`${target}: ${size.toFixed(1)} MB, ${files.length} files inside`);
if (size > 100) throw new Error("GitHub refuses files over 100 MB");
if (size > 50) console.warn("GitHub warns about files over 50 MB");

/* Open it as a file and make sure that it is whole. */
const problems = [];
const browser = await playwright().chromium.launch();
try {
  for (const [name, width] of [["phone", 390], ["computer", 1440]]) {
    const page = await browser.newPage({ viewport: { width, height: 844 } });
    page.on("request", (request) => {
      const url = request.url();
      const own = url.split(/[?#]/)[0] === pathToFileURL(target).href;
      if (!own && !/^(blob|data):/.test(url)) problems.push(`${name}: asked for ${url}`);
    });
    page.on("pageerror", (error) => problems.push(`${name}: ${error.message}`));
    page.on("console", (line) => line.type() === "error" && problems.push(`${name}: ${line.text()}`));
    await page.goto(pathToFileURL(target).href);
    for (const tab of [0, 1]) {
      const button = page.locator(".roles button").nth(tab);
      await button.click();
      if ((await button.getAttribute("aria-pressed")) !== "true") problems.push(`${name}: tab ${tab} did not open`);
      const films = await page.locator(".phone-screen video, .clip video").count();
      for (let i = 0; i < films; i += 1) {
        const film = page.locator(".phone-screen video, .clip video").nth(i);
        await film.scrollIntoViewIfNeeded();
        const moves = await film.evaluate(async (el) => {
          el.muted = true;
          const from = performance.now();
          while (performance.now() - from < 8000) {
            if (el.currentTime > 0.1) return true;
            el.play().catch(() => undefined);
            await new Promise((done) => setTimeout(done, 100));
          }
          return false;
        });
        if (!moves) problems.push(`${name}: tab ${tab}, film ${i} does not play`);
      }
      const broken = await page.evaluate(() =>
        [...document.images].filter((el) => !el.complete || el.naturalWidth === 0).map((el) => el.alt),
      );
      if (broken.length > 0) problems.push(`${name}: broken pictures: ${broken.join(", ")}`);
    }
    await page.evaluate(() => scrollTo(0, 0));
    const links = page.locator(".hero .cvs a");
    for (let i = 0; i < (await links.count()); i += 1) {
      const [file] = await Promise.all([
        page.waitForEvent("download", { timeout: 5000 }).catch(() => null),
        links.nth(i).click(),
      ]);
      if (!file?.suggestedFilename().endsWith(".pdf")) {
        problems.push(`${name}: CV ${i} was saved as ${file?.suggestedFilename() ?? "nothing"}`);
      }
    }
    const missing = await page.evaluate(() => window.__missing);
    if (missing.length > 0) problems.push(`${name}: not inside: ${missing.join(", ")}`);
    await page.close();
  }
} finally {
  await browser.close();
}
if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`${basename(target)} opens as a file: both tabs, films, pictures and CVs work, nothing is loaded from outside`);
