// node compare.mjs <baseDir> <newDir|url>
// Is the page the same as main, apart from the two additions?
// Boxes, words, styles and pixels, at three widths and with both tabs.
import { open, playwright } from "./lib.mjs";

const [, , baseTarget, newTarget] = process.argv;
if (!newTarget) {
  console.error("Usage: node compare.mjs <baseDir> <newDir|url>");
  process.exit(2);
}
const SIZES = [[390, 844], [768, 1024], [1440, 900]];
const TABS = [["product", "/"], ["ios", "/?ios"]];

/** Runs in the page: every element that is not an addition, with its box, words and look. */
function measure() {
  const STYLES = [
    "display", "font-family", "font-size", "font-weight", "line-height", "letter-spacing", "text-align",
    "color", "background-color", "background-image", "opacity", "visibility", "box-shadow", "text-shadow",
    "border-top-width", "border-right-width", "border-bottom-width", "border-left-width",
    "border-top-color", "border-bottom-color", "border-top-left-radius", "border-bottom-right-radius",
    "padding-top", "padding-right", "padding-bottom", "padding-left",
    "margin-top", "margin-right", "margin-bottom", "margin-left", "order", "gap",
  ];
  const look = (el, part) => {
    const style = getComputedStyle(el, part);
    return Object.fromEntries(STYLES.map((name) => [name, style.getPropertyValue(name)]));
  };
  const flow = document.querySelector(".flow");
  let added = 0;
  if (flow) {
    const style = getComputedStyle(flow);
    added = flow.getBoundingClientRect().height + parseFloat(style.marginTop) + parseFloat(style.marginBottom);
  }
  const items = [];
  for (const el of document.querySelectorAll("body, body *")) {
    if (el.matches("canvas.hero-net, script, .flow, .flow *")) continue;
    const box = el.getBoundingClientRect();
    // A hidden element has no place on the page, so nothing can shift it.
    const after = flow && el.getClientRects().length > 0 && flow.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING;
    items.push({
      name: `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ""}${el.getAttribute("class") ? `.${el.getAttribute("class").trim().split(/\s+/).join(".")}` : ""}`,
      text: [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.data).join("|"),
      x: box.x,
      y: box.y + scrollY - (after ? added : 0),
      width: box.width,
      height: box.height - (flow && el.contains(flow) ? added : 0),
      look: look(el),
      before: look(el, "::before"),
      after: look(el, "::after"),
    });
  }
  return { items, added, net: document.querySelector("canvas.hero-net") !== null, wide: document.documentElement.scrollWidth };
}

async function look(browser, url, [width, height]) {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion: "reduce" });
  // Films rest, so that both pages show the same still pictures and buttons.
  await context.addInitScript(() => localStorage.setItem("films", "off"));
  await context.route(/\.(mp4|mp3)$/, (route) => route.abort());
  const page = await context.newPage();
  await page.goto(url, { waitUntil: "networkidle" });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((el) => el.decode().catch(() => undefined)));
  });
  await page.waitForTimeout(300);
  const boxes = await page.evaluate(measure);
  await page.addStyleTag({ content: "canvas.hero-net, .flow { display: none !important }" });
  const picture = await page.screenshot({ fullPage: true, animations: "disabled" });
  await context.close();
  return { ...boxes, picture };
}

function differences(a, b) {
  const found = [];
  if (a.items.length !== b.items.length) found.push(`${a.items.length} elements on main, ${b.items.length} now`);
  if (a.wide !== b.wide) found.push(`page width ${a.wide} on main, ${b.wide} now`);
  a.items.forEach((one, i) => {
    const two = b.items[i];
    if (!two) return;
    const say = (what, x, y) => found.push(`${one.name}: ${what} ${JSON.stringify(x)} on main, ${JSON.stringify(y)} now`);
    if (one.name !== two.name) say("element", one.name, two.name);
    if (one.text !== two.text) say("words", one.text, two.text);
    for (const key of ["x", "y", "width", "height"]) {
      if (Math.abs(one[key] - two[key]) > 0.05) say(key, one[key], two[key]);
    }
    for (const part of ["look", "before", "after"]) {
      for (const key of Object.keys(one[part])) {
        if (one[part][key] !== two[part][key]) say(`${part} ${key}`, one[part][key], two[part][key]);
      }
    }
  });
  return found;
}

/** The browser reads the pictures, so no image library is needed. */
async function pixels(browser, a, b) {
  const page = await browser.newPage();
  const result = await page.evaluate(async (pictures) => {
    const [one, two] = await Promise.all(
      pictures.map(async (data) => {
        const picture = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
        const canvas = new OffscreenCanvas(picture.width, picture.height);
        const pen = canvas.getContext("2d", { willReadFrequently: true });
        pen.drawImage(picture, 0, 0);
        return pen.getImageData(0, 0, picture.width, picture.height);
      }),
    );
    if (one.width !== two.width || one.height !== two.height) {
      return { count: -1, size: `${one.width}x${one.height} on main, ${two.width}x${two.height} now` };
    }
    const p = new Uint32Array(one.data.buffer);
    const q = new Uint32Array(two.data.buffer);
    let count = 0;
    let first = -1;
    for (let i = 0; i < p.length; i += 1) {
      if (p[i] === q[i]) continue;
      count += 1;
      if (first < 0) first = i;
    }
    return { count, first: first < 0 ? "" : `${first % one.width},${Math.floor(first / one.width)}` };
  }, [a.toString("base64"), b.toString("base64")]);
  await page.close();
  return result;
}

const base = await open(baseTarget);
const next = await open(newTarget);
const browser = await playwright().chromium.launch();
let bad = 0;
try {
  for (const size of SIZES) {
    for (const [tab, path] of TABS) {
      const a = await look(browser, base.url + path, size);
      const b = await look(browser, next.url + path, size);
      const found = differences(a, b);
      const picture = await pixels(browser, a.picture, b.picture);
      const ok = found.length === 0 && picture.count === 0;
      if (!ok) bad += 1;
      console.log(
        `${ok ? "PASS" : "FAIL"} ${size[0]} px, ${tab}: ${a.items.length} elements, ${found.length} differences, ` +
          `${picture.count < 0 ? `sizes differ (${picture.size})` : `${picture.count} pixels differ`}; ` +
          `net ${b.net ? "found" : "absent"}, picture adds ${Math.round(b.added * 10) / 10} px`,
      );
      for (const line of found.slice(0, 12)) console.log(`     ${line}`);
      if (found.length > 12) console.log(`     and ${found.length - 12} more`);
      if (picture.count > 0) console.log(`     first different pixel at ${picture.first}`);
    }
  }
} finally {
  await browser.close();
  base.close();
  next.close();
}
process.exit(bad === 0 ? 0 : 1);
