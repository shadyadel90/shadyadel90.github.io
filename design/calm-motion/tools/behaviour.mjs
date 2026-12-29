// node behaviour.mjs <dir|url>
// Do the two moving pictures move, rest and stand still when they should?
import { open, playwright } from "./lib.mjs";

const target = process.argv[2];
if (!target) {
  console.error("Usage: node behaviour.mjs <dir|url>");
  process.exit(2);
}
const PARTS = [
  ["net", "canvas.hero-net"],
  ["AI picture", ".flow [data-motion]"],
];
const site = await open(target);
const browser = await playwright().chromium.launch();
// With real scroll bars, because a full-width background can be too wide only then.
const barred = await playwright().chromium.launch({ ignoreDefaultArgs: ["--hide-scrollbars"] });
const rows = [];
const check = (name, ok, note = "") => rows.push({ name, ok, note });
const errors = [];

async function visit(size, reducedMotion = "no-preference", from = browser) {
  const context = await from.newContext({ viewport: size, reducedMotion });
  await context.addInitScript(() => {
    const real = window.requestAnimationFrame.bind(window);
    window.__frames = 0;
    window.requestAnimationFrame = (run) => {
      window.__frames += 1;
      return real(run);
    };
  });
  const page = await context.newPage();
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (line) => line.type() === "error" && errors.push(line.text()));
  await page.goto(site.url, { waitUntil: "load" });
  await page.waitForSelector(".hero");
  return page;
}

const state = (page, part) => page.locator(part).first().getAttribute("data-motion");
/** Waits a moment for the state, then says what it is. */
async function becomes(page, part, wanted) {
  await page
    .waitForFunction(([p, w]) => document.querySelector(p)?.dataset.motion === w, [part, wanted], { timeout: 2500 })
    .catch(() => undefined);
  return state(page, part);
}
const show = (page, part) =>
  page.evaluate((p) => document.querySelector(p).scrollIntoView({ block: "center", behavior: "instant" }), part);
/** The canvas as text. An animation drawn without a canvas is compared by its markup. */
const drawing = (page, part) =>
  page.evaluate((p) => {
    const el = document.querySelector(p);
    const canvas = el.matches("canvas") ? el : (el.querySelector("canvas") ?? el.parentElement.querySelector("canvas"));
    return canvas ? canvas.toDataURL() : el.outerHTML;
  }, part);
async function changes(page, part, wait) {
  const before = await drawing(page, part);
  await page.waitForTimeout(wait);
  return before !== (await drawing(page, part));
}
async function frames(page, wait = 1000) {
  await page.evaluate(() => (window.__frames = 0));
  await page.waitForTimeout(wait);
  return page.evaluate(() => window.__frames);
}

try {
  for (const size of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
    const page = await visit(size);
    for (const [name, part] of PARTS) {
      const title = `${size.width} px, ${name}`;
      if ((await page.locator(part).count()) === 0) {
        check(`${title}: is on the page`, false, `no ${part}`);
        continue;
      }
      await show(page, part);
      const on = await becomes(page, part, "on");
      check(`${title}: moves in view`, on === "on" && (await changes(page, part, 700)), on);

      await page.evaluate(() => {
        Object.defineProperty(document, "hidden", { configurable: true, get: () => true });
        document.dispatchEvent(new Event("visibilitychange"));
      });
      const hidden = await becomes(page, part, "off");
      await page.waitForTimeout(1500); // the page's own counting numbers come to rest
      const asked = await frames(page);
      check(`${title}: rests in a hidden tab`, hidden === "off" && asked === 0, `${hidden}, ${asked} frames`);
      await page.evaluate(() => {
        delete document.hidden;
        document.dispatchEvent(new Event("visibilitychange"));
      });
      check(`${title}: goes on afterwards`, (await becomes(page, part, "on")) === "on");

      await page.evaluate(
        (p) => scrollTo({ top: document.querySelector(p).getBoundingClientRect().top + scrollY > 1500 ? 0 : document.body.scrollHeight, behavior: "instant" }),
        part,
      );
      const away = await becomes(page, part, "off");
      check(`${title}: rests off screen`, away === "off" && !(await changes(page, part, 700)), away);
    }
    const button = page.locator(".play-all");
    // A scripted click does not scroll the page away from what is checked.
    const press = () => button.evaluate((el) => el.click());
    await press();
    const label = (await button.textContent()).trim();
    for (const [name, part] of PARTS) {
      if ((await page.locator(part).count()) === 0) continue;
      await show(page, part);
      await page.waitForTimeout(1800);
      const off = await state(page, part);
      const moved = await changes(page, part, 700);
      const asked = await frames(page);
      check(`${size.width} px, ${name}: "Pause films" stops it`, label === "Play films" && off === "off" && !moved && asked === 0, `${off}, ${asked} frames`);
    }
    await page.reload();
    for (const [name, part] of PARTS) {
      if ((await page.locator(part).count()) === 0) continue;
      await show(page, part);
      await page.waitForTimeout(400);
      const off = await state(page, part);
      check(`${size.width} px, ${name}: still paused after a reload`, off === "off", off);
    }
    await press();
    for (const [name, part] of PARTS) {
      if ((await page.locator(part).count()) === 0) continue;
      await show(page, part);
      const on = await becomes(page, part, "on");
      check(`${size.width} px, ${name}: "Play films" starts it`, on === "on" && (await changes(page, part, 700)), on);
    }
    await page.context().close();

    const calm = await visit(size, "reduce");
    for (const [name, part] of PARTS) {
      if ((await calm.locator(part).count()) === 0) continue;
      await show(calm, part);
      await calm.waitForTimeout(500);
      const still = await state(calm, part);
      const moved = await changes(calm, part, 1500);
      const asked = await frames(calm);
      const drawn = await calm.evaluate((p) => {
        const el = document.querySelector(p);
        const canvas = el.matches("canvas") ? el : (el.querySelector("canvas") ?? el.parentElement.querySelector("canvas"));
        if (!canvas) return true;
        const { data } = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height);
        return data.some((value, i) => i % 4 === 3 && value > 0);
      }, part);
      check(`${size.width} px, ${name}: a finished still picture with reduced motion`, still === "still" && !moved && asked === 0 && drawn, `${still}, ${asked} frames, ${drawn ? "drawn" : "empty"}`);
    }
    await calm.context().close();
  }

  for (const width of [320, 390, 768, 1440]) {
    const page = await visit({ width, height: 844 }, "no-preference", barred);
    await page.waitForTimeout(400);
    const [whole, seen] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
    check(`${width} px: nothing sticks out sideways`, whole <= seen, `${whole} of ${seen}`);
    await page.context().close();
  }
  check("no errors in the console", errors.length === 0, [...new Set(errors)].slice(0, 3).join(" / "));
} finally {
  await browser.close();
  await barred.close();
  site.close();
}

for (const { name, ok, note } of rows) console.log(`${ok ? "PASS" : "FAIL"}  ${name}${note ? `  (${note})` : ""}`);
const failed = rows.filter(({ ok }) => !ok).length;
console.log(`${rows.length - failed} of ${rows.length} passed`);
process.exit(failed === 0 ? 0 : 1);
