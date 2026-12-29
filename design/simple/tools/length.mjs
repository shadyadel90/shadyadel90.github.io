// node length.mjs <dir|url> [width] [height]: how long the page is, whole and by part, on both tabs.
import { open, playwright } from "../../calm-motion/tools/lib.mjs";

const [target, width = "390", height = "844"] = process.argv.slice(2);
const site = await open(target);
const browser = await playwright().chromium.launch();
for (const tab of ["", "?ios"]) {
  const page = await browser.newPage({ viewport: { width: +width, height: +height } });
  await page.goto(`${site.url}/${tab}`, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
  const found = await page.evaluate(() => ({
    whole: document.documentElement.scrollHeight,
    parts: [...document.querySelectorAll("main > section, main > .me > *, footer")].map((el) => {
      const { top, bottom } = el.getBoundingClientRect();
      return `${el.id || el.className} ${Math.round(bottom - top)}`;
    }),
  }));
  console.log(`${tab || "first tab"}: ${found.whole} px = ${(found.whole / +height).toFixed(2)} screens of ${width} x ${height}`);
  console.log(`  ${found.parts.join(", ")}`);
}
await browser.close();
site.close();
