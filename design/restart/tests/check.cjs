// Checks one standalone opening in Chromium. Usage: node design/restart/tests/check.cjs drop [shotsDir]
const { chromium } = require("playwright");
const { resolve } = require("node:path");
const { statSync, mkdirSync } = require("node:fs");
const name = process.argv[2], shots = process.argv[3];
const url = "file://" + resolve(__dirname, "..", `opening-${name}.html`);
if (shots) mkdirSync(shots, { recursive: true });
let bad = 0;
const ok = (c, label, extra = "") => { if (!c) bad++; console.log(`${c ? "ok  " : "FAIL"} ${label} ${extra}`); };
const norm = (s) => s.replace(/[\s\u00a0]+/g, " ").replace(/[’‘]/g, "'").trim();
const both = ["Shady Adel", "Egypt", "Hear my story", "0:42", "Read it instead", "Download my CV",
  "AI helps me build. The decisions are mine.", "I plan it and design it first.",
  "AI agents do the heavy lifting, each model where it's strongest.", "I check the work before it goes anywhere."];
const views = {
  product: ["I'm Shady. I turn ideas into products.", "With AI beside me, and real iOS engineering behind me.", "See my products"],
  ios: ["I'm Shady. I build iPhone apps that open fast and feel easy.", "Groceries and car charging, live on the App Store.", "See my iPhone apps"],
};
const sizes = { computer: [1440, 900], laptop: [1280, 720], wide: [1920, 1080], iphone: [390, 664], small: [320, 568], tablet: [820, 1180], landscape: [844, 390] };
// Two pictures of the first screen: do they differ?
const moves = async (p, ms = 700) => { const a = await p.screenshot(); await p.waitForTimeout(ms); return !a.equals(await p.screenshot()); };
const text = (p) => p.evaluate(() => document.body.textContent).then(norm);

async function layout(b, label, [width, height]) {
  const touch = width < 900;
  const ctx = await b.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch });
  const p = await ctx.newPage(); const errors = [], net = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  p.on("request", (r) => /^https?:/.test(r.url()) && net.push(r.url()));
  await p.goto(url); await p.waitForTimeout(3500);
  if (shots) await p.screenshot({ path: `${shots}/${name}-${label}.png` });
  const wide = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  ok(wide <= 0, `${label}: no sideways scroll`, wide > 0 ? `${wide}px` : "");
  const small = await p.evaluate(() => [...document.querySelectorAll("a,button,summary")].filter((e) => {
    const r = e.getBoundingClientRect(); return r.width && getComputedStyle(e).visibility !== "hidden" && (r.height < 43.5 || r.width < 43.5);
  }).map((e) => (e.textContent.trim() || e.getAttribute("aria-label")) + " " + Math.round(e.getBoundingClientRect().width) + "x" + Math.round(e.getBoundingClientRect().height)));
  if (touch) ok(!small.length, `${label}: tap targets are 44px`, small.join("; "));
  const main = await p.evaluate(() => { const r = document.querySelector("[data-main]").getBoundingClientRect(); return r.bottom; });
  if (label !== "landscape") ok(main <= height, `${label}: main button on the first screen`, `${Math.round(main)}/${height}`);
  await p.locator("#how").scrollIntoViewIfNeeded(); await p.locator("#how").evaluate((e) => e.scrollIntoView()); await p.waitForTimeout(3500);
  if (shots) await p.screenshot({ path: `${shots}/${name}-${label}-how.png` });
  ok(!errors.length, `${label}: no errors`, errors.join(" | ")); ok(!net.length, `${label}: nothing from the network`, net.join(" "));
  await ctx.close();
}
async function behaviour(b) {
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); await p.goto(url); await p.waitForTimeout(1200);
  const h1 = async () => norm(await p.locator("h1").evaluate((e) => e.getAttribute("aria-label") || e.textContent));
  const tab = (n) => p.locator("[data-view]").filter({ hasText: n });
  for (const [id, n] of [["product", "AI Product Engineer"], ["ios", "Software Engineer - iOS"], ["product", "AI Product Engineer"]]) {
    await tab(n).click(); await p.waitForTimeout(900); const t = await text(p);
    ok((await h1()) === views[id][0], `${id}: headline`, await h1());
    const lost = [...both, ...views[id].slice(1)].filter((w) => !t.includes(w)); ok(!lost.length, `${id}: words`, lost.join(" | "));
    ok((await tab(n).getAttribute("aria-pressed")) === "true", `${id}: tab is marked open`);
    ok((await p.locator("[data-main]").getAttribute("href")) === `https://shadyadel90.github.io/${id === "ios" ? "?ios#work" : "#projects"}`, `${id}: main button link`);
    ok((await p.locator("[data-cv]").first().textContent()).includes(id === "ios" ? "iOS" : "AI product"), `${id}: right CV first`);
  }
  await tab("Software Engineer - iOS").focus(); await p.keyboard.press("Enter"); await p.waitForTimeout(300);
  ok((await h1()) === views.ios[0], "keyboard opens a tab");
  await p.locator("[data-voice]").first().click(); await p.waitForTimeout(600);
  ok(await p.evaluate(() => [...document.querySelectorAll("audio")].some((a) => !a.paused)), "the story plays");
  await p.locator("[data-voice]").first().click();
  await p.evaluate(() => scrollTo(0, 0)); await p.mouse.move(2, 2); await p.waitForTimeout(400);
  ok(await moves(p), "the opening moves");
  await p.locator("[data-pause]").first().click(); await p.mouse.move(2, 2); await p.waitForTimeout(900);
  ok(!(await moves(p)), "the pause button stops it");
  await p.goto(url + "?ios"); await p.waitForTimeout(500); ok((await h1()) === views.ios[0], "?ios opens the iOS tab");
  await p.close();
}
async function reduced(b) {
  const c = await b.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" }); const p = await c.newPage();
  await p.goto(url); await p.waitForTimeout(1200);
  ok(!(await moves(p, 1200)), "reduced motion: the opening is still");
  if (shots) await p.screenshot({ path: `${shots}/${name}-reduced.png` });
  await p.locator("#how").evaluate((e) => e.scrollIntoView()); await p.waitForTimeout(1000);
  ok(!(await moves(p, 1200)), "reduced motion: the picture is still");
  if (shots) await p.screenshot({ path: `${shots}/${name}-reduced-how.png` });
  await c.close();
}
(async () => {
  const b = await chromium.launch();
  ok(statSync(url.slice(7)).size < 5e6, "file under 5 MB", Math.round(statSync(url.slice(7)).size / 1024) + " KB");
  await Promise.all([...Object.entries(sizes).map(([l, s]) => layout(b, l, s))]);
  await behaviour(b); await reduced(b);
  await b.close(); console.log(bad ? `${bad} failed` : "all passed"); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
