// node check.mjs <dir|url> [screenshotDir]: the five changes, seen in a real browser.
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { open, playwright } from "../../calm-motion/tools/lib.mjs";
import { cvs, profile, projects, site as person, views, withAi } from "../../../src/data/portfolio.ts";
import { layOut } from "../../../src/lib/flow.ts";

const [target, shots = ""] = process.argv.slice(2);
if (!target) {
  console.error("Usage: node check.mjs <dir|url> [screenshotDir]");
  process.exit(2);
}
if (shots) mkdirSync(shots, { recursive: true });
/** A little longer than one round of the picture. */
const WATCH = 11500;
const ACCENT = [157, 188, 205];
const QUIET = [155, 168, 176];

const site = await open(target);
const { chromium } = playwright();
const browser = await chromium.launch();
// With real scroll bars, because something can be too wide only then.
const barred = await chromium.launch({ ignoreDefaultArgs: ["--hide-scrollbars"] });
const rows = [];
const plain = (text) => (text ?? "").replace(/\s+/g, " ").trim();
const skills = profile.skills.flatMap(({ items }) => items);

async function run(width, tab, reducedMotion = "no-preference") {
  const title = `${width} px ${tab.id}${reducedMotion === "reduce" ? ", reduced motion" : ""}`;
  const check = (name, ok, note = "") => rows.push({ name: `${title}: ${name}`, ok: Boolean(ok), note: String(note) });
  const context = await browser.newContext({ viewport: { width, height: width < 760 ? 844 : 900 }, reducedMotion });
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (line) => line.type() === "error" && errors.push(line.text()));
  page.on("response", (res) => res.status() >= 400 && errors.push(`${res.status()} ${res.url()}`));
  page.on("requestfailed", (req) => {
    // A film that is stopped while it loads is not an error.
    if (req.failure()?.errorText !== "net::ERR_ABORTED") errors.push(`${req.failure()?.errorText} ${req.url()}`);
  });
  const text = async (part) => plain(await page.locator(part).first().innerText());
  const wide = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  const show = (part) =>
    page.evaluate((p) => document.querySelector(p).scrollIntoView({ block: "center", behavior: "instant" }), part);
  const shot = (name) =>
    shots ? page.screenshot({ path: join(shots, `${width}-${tab.id}${name}.png`), fullPage: true }) : undefined;

  try {
    await page.goto(`${site.url}/${tab.id === "ios" ? "?ios" : ""}`, { waitUntil: "load" });
    await page.waitForSelector(".hero");
    await page.evaluate(() => document.fonts.ready);
    if (reducedMotion === "no-preference") {
      await words();
      await skillBox();
      await shot("");
    }
    await picture();
  } catch (error) {
    check("the check ran to its end", false, error.message.split("\n")[0]);
  }
  check("no errors in the console", errors.length === 0, [...new Set(errors)].slice(0, 3).join(" / "));
  await context.close();

  async function words() {
    // The first screen and the tabs stay as they were.
    check("headline and the line under it", (await text("h1")) === tab.headline && (await text(".hero .lead")) === tab.sub);
    const names = await page.locator(".roles button").evaluateAll((all) => all.map((el) => el.textContent.trim()));
    check("tab names", names.join("|") === views.map((view) => view.tab).join("|"), names.join("|"));

    // 1. The words of the AI picture.
    const drawing = page.locator(".flow-panel svg");
    check("AI picture: its description", (await drawing.getAttribute("aria-label")) === withAi.picture.alt);
    const labels = (await drawing.locator("text").evaluateAll((all) =>
      all.map((el) => [...(el.querySelector("tspan") ? el.querySelectorAll("tspan") : [el])].map((t) => t.textContent).join(" ")),
    )).map(plain).join("|");
    check("AI picture: four steps in order", labels === "My idea|AI helps|I check|People use it", labels);
    const beside = await page.evaluate(() => {
      const part = document.querySelector("#ai").cloneNode(true);
      part.querySelectorAll("details, .tools").forEach((el) => el.remove());
      return part.textContent;
    });
    check("AI words: no agents, no strongest", !/agents|strongest/i.test(beside));

    // 2. The numbers.
    await show("#figures");
    await page.waitForTimeout(1800);
    for (const el of await page.locator(".figure").all()) await el.evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" }));
    await page.waitForTimeout(1800);
    const seen = plain(
      await page.evaluate(() => {
        const part = document.querySelector("#figures").cloneNode(true);
        part.querySelectorAll(".sr-only").forEach((el) => el.remove());
        return part.textContent.replace(/([a-z])(?=[A-Z0-9])/g, "$1 ");
      }),
    );
    check("numbers: Almost 1 second", /Almost ?1 second/.test(seen) && seen.includes("faster to open") && !/800|\bms\b/.test(seen), seen.slice(0, 90));
    check("numbers: the other two stay", /Up to ?80%/.test(seen) && /About ?10%/.test(seen));

    // 3. The buttons on the cards.
    const links = await page.locator(".project .meta a").evaluateAll((all) =>
      all.map((el) => `${el.textContent.trim()}|${el.getAttribute("aria-label")}|${el.getAttribute("href")}`),
    );
    const wanted = projects.flatMap(({ name, demoUrl, githubUrl }) => [
      ...(demoUrl ? [`Try it|${name}: Try it|${demoUrl}`] : []),
      ...(githubUrl ? [`See the code|${name}: See the code|${githubUrl}`] : []),
    ]);
    check("cards: Try it, See the code, same links", links.join() === wanted.join(), links.slice(0, 2).join(" "));
    check("contact: GitHub stays", (await page.locator(`#contact a[href="${person.githubUrl}"]`).innerText()).trim() === "GitHub");
    const files = await page.locator("#contact .cvs a").evaluateAll((all) => all.map((el) => el.getAttribute("href")));
    check("CV files stay", cvs.every(({ file }) => files.some((href) => href.endsWith(file))));

    // 5. Nothing is lost, and nothing is told twice.
    const products = await text("#projects");
    const apps = await text("#work");
    check("all products and apps", projects.every(({ name, line }) => products.includes(name) && products.includes(line)) && profile.productionApps.every(({ name }) => apps.includes(name)));
    const films = await page.locator("main video").count();
    check("all films", films === projects.length + profile.productionApps.length + 2, films);
    const past = await text("#experience");
    const jobs = profile.experience.map(({ role, organization }) => [role, organization]).flat();
    check("all jobs", jobs.every((part) => past.includes(part)));
    const about = await text("#about");
    check("about: the hard problem line", about.includes("Give me a hard problem"));
    if (width < 900) {
      check("about: the degree", about.includes("BSc Computer Science"));
      check("about: army and Mashrou' Siin only under the jobs", !/army|armed forces|siin|lieutenant/i.test(about));
    }
    check("nothing sticks out sideways", (await wide()) <= 0);
  }

  // 4. The skills.
  async function skillBox() {
    const box = page.locator("details.skills-box:visible");
    const count = await box.count();
    check("For engineers: one button", count === 1, count);
    if (count !== 1) return;
    const button = box.locator("summary");
    const inside = () =>
      box.locator("dd").evaluateAll((all) =>
        all.filter((el) => el.checkVisibility({ contentVisibilityAuto: true }) && el.getBoundingClientRect().height > 0).map((el) => el.textContent).join(", "),
      );
    const isOpen = () => box.evaluate((el) => el.open);
    const height = (await button.boundingBox()).height;
    check("For engineers: named, closed, 44 px or more", plain(await button.innerText()) === "For engineers" && !(await isOpen()) && (await inside()) === "" && height >= 44, `${height} px`);
    const body = await page.locator("body").innerText();
    check("For engineers: no skill shown outside it", !body.includes("Prompt engineering") && !body.includes("Objective-C"));
    const ways = [
      ["click", () => button.click()],
      ["Enter", () => button.press("Enter")],
      ["Space", () => button.press("Space")],
    ];
    for (const [name, press] of ways) {
      await press();
      const opened = await isOpen();
      const list = (await inside()).split(", ");
      const missing = skills.filter((skill) => !list.includes(skill));
      const over = await wide();
      if (name === "click") await shot("-skills");
      await press();
      check(`For engineers: ${name} opens and closes it`, opened && missing.length === 0 && over <= 0 && !(await isOpen()) && (await inside()) === "", missing.join(", "));
    }
  }

  // 1. The picture itself, read from its canvas.
  async function picture() {
    const part = ".flow-panel";
    await show(part);
    await page
      .waitForFunction((p) => document.querySelector(p)?.dataset.motion === "on", part, { timeout: 3000 })
      .catch(() => undefined);
    const motion = () => page.locator(part).getAttribute("data-motion");
    check("AI picture: moves in view", (await motion()) === "on");
    const plan = layOut(await page.locator(part).evaluate((el) => el.clientWidth));
    const boxes = {
      gate: { x: plan.gate.x - plan.gateSize, y: plan.gate.y - plan.gateSize, width: plan.gateSize * 2, height: plan.gateSize * 2 },
      last: { x: plan.people.x - 1, y: plan.people.y - 1, width: plan.people.width + 2, height: plan.people.height + 2 },
    };
    const seen = await page.evaluate(
      async ({ boxes, watch, ACCENT, QUIET }) => {
        const canvas = document.querySelector(".flow-panel canvas");
        const ctx = canvas.getContext("2d");
        const sharp = canvas.width / canvas.clientWidth;
        const read = ({ x, y, width, height }) => ctx.getImageData(x * sharp, y * sharp, width * sharp, height * sharp).data;
        const near = (d, i, [r, g, b]) => d[i + 3] > 200 && Math.abs(d[i] - r) + Math.abs(d[i + 1] - g) + Math.abs(d[i + 2] - b) < 14;
        const found = [];
        const pictures = new Set();
        const start = performance.now();
        while (performance.now() - start < watch) {
          const gate = read(boxes.gate);
          let accent = 0;
          let quiet = 0;
          for (let i = 0; i < gate.length; i += 4) {
            if (near(gate, i, ACCENT)) accent += 1;
            else if (near(gate, i, QUIET)) quiet += 1;
          }
          const last = read(boxes.last);
          let lit = 0;
          for (let i = 3; i < last.length; i += 4) lit += last[i];
          found.push({ t: (performance.now() - start) / 1000, accent, quiet, lit: lit / (last.length / 4) });
          if (found.length % 4 === 0) pictures.add(canvas.toDataURL());
          await new Promise((done) => setTimeout(done, 80));
        }
        return { found, pictures: pictures.size };
      },
      { boxes, watch: WATCH, ACCENT, QUIET },
    );
    const { found, pictures } = seen;
    check("AI picture: changes for a full round", pictures > 10, `${pictures} different pictures`);
    const closed = found.filter(({ accent, quiet }) => quiet > 15 && accent === 0);
    const opened = found.filter(({ accent, quiet }) => accent > 15 && quiet === 0);
    const turns = opened.some(({ t }) => closed.some((c) => c.t < t)) && closed.length > 0;
    check("AI picture: the gate is closed, then opens", turns, `closed in ${closed.length}, open in ${opened.length} of ${found.length}`);
    const least = Math.min(...found.map(({ lit }) => lit));
    const most = found.reduce((a, b) => (b.lit > a.lit ? b : a));
    const wait = Math.min(...opened.filter(({ t }) => t <= most.t).map(({ t }) => most.t - t));
    // Dark while the gate has been shut, lit while it is open or shortly after.
    check("AI picture: People use it lights up after the gate opens", most.lit > least + 8 && wait < 2.5, `${least.toFixed(0)} to ${most.lit.toFixed(0)}, ${wait.toFixed(1)} s after an open gate`);
    if (reducedMotion === "reduce") return;

    const press = () => page.locator(".play-all").evaluate((el) => el.click());
    const drawn = () => page.locator(`${part} canvas`).evaluate((el) => el.toDataURL());
    await press();
    await page.waitForTimeout(300);
    const one = await drawn();
    await page.waitForTimeout(1200);
    check("AI picture: Pause films stops it", (await motion()) === "off" && one === (await drawn()));
    await press();
    await page.waitForTimeout(2500);
    check("AI picture: Play films starts it again", (await motion()) === "on" && one !== (await drawn()));
  }
}

async function bars(width, tab) {
  const page = await barred.newPage({ viewport: { width, height: 844 } });
  await page.goto(`${site.url}/${tab.id === "ios" ? "?ios" : ""}`, { waitUntil: "load" });
  await page.waitForTimeout(500);
  const [whole, seen] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
  rows.push({ name: `${width} px ${tab.id}, with scroll bars: nothing sticks out sideways`, ok: whole <= seen, note: `${whole} of ${seen}` });
  await page.close();
}

try {
  for (const width of [320, 390, 768, 1440]) {
    // Two pages at a time: more would make the moving pictures stutter.
    await Promise.all(views.map((tab) => run(width, tab)));
    await Promise.all(views.map((tab) => bars(width, tab)));
  }
  await Promise.all([run(390, views[0], "reduce"), run(1440, views[1], "reduce")]);
} finally {
  await browser.close();
  await barred.close();
  site.close();
}

for (const { name, ok, note } of rows) console.log(`${ok ? "PASS" : "FAIL"}  ${name}${note ? `  (${note})` : ""}`);
const failed = rows.filter(({ ok }) => !ok).length;
console.log(`${rows.length - failed} of ${rows.length} passed`);
process.exit(failed === 0 ? 0 : 1);
