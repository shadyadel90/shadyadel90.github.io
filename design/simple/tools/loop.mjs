/** Checks the AI picture's timing without a browser: node design/simple/tools/loop.mjs */
import { ARRIVE, OPEN, ROUND, START, WAIT, drawFlow, layOut } from "../../../src/lib/flow.ts";

const colours = { accent: "accent", quiet: "quiet", ground: "ground" };

/** Every shape of one frame that can be seen: name, numbers, strength. */
function frame(plan, time) {
  const shapes = [];
  let path = [];
  const ctx = { globalAlpha: 1 };
  for (const name of ["moveTo", "lineTo", "arc", "roundRect"]) ctx[name] = (...n) => path.push([name, ...n]);
  ctx.beginPath = () => (path = []);
  ctx.clearRect = () => {};
  ctx.fillRect = (...n) => shapes.push({ kind: "rect", n, alpha: ctx.globalAlpha });
  for (const kind of ["fill", "stroke"]) {
    ctx[kind] = () => shapes.push({ kind, n: path.flat(), alpha: ctx.globalAlpha, colour: ctx[`${kind}Style`] });
  }
  drawFlow(ctx, plan, colours, time, false);
  return shapes.filter(({ alpha }) => alpha > 0.004);
}

/** The light's head: a small full circle. */
const heads = (shapes) => shapes.filter(({ kind, n }) => kind === "fill" && n[0] === "arc" && n[3] === 2.6);
/** Half of the gate, drawn in this colour at full strength. */
const gateIs = (shapes, colour) =>
  shapes.some((s) => s.kind === "stroke" && s.colour === colour && s.alpha > 0.99 && s.n.length === 9);

let failed = 0;
const check = (name, good) => {
  console.log(`${good ? "PASS" : "FAIL"}  ${name}`);
  if (!good) failed += 1;
};

for (const width of [270, 340, 686, 1294]) {
  const plan = layOut(width);
  const end = frame(plan, ROUND - 1e-6);
  const start = frame(plan, ROUND);
  const near = (a, b) => typeof a !== "number" || Math.abs(a - b) < 0.01;
  check(
    `${width} px: the end of a round is its beginning`,
    end.length === start.length &&
      end.every((s, i) => Math.abs(s.alpha - start[i].alpha) < 0.01 && s.n.every((v, j) => near(v, start[i].n[j]))),
  );

  let wrongCount = 0;
  let slipped = 0;
  let passed = 0;
  let waited = 0;
  let backwards = 0;
  let lastX = 0;
  let opened = [false, false];
  let boxLit = [0, 0];
  let boxEarly = 0;
  for (let t = 0; t < 2 * ROUND; t += 1 / 120) {
    const now = t % ROUND;
    const n = Math.floor(t / ROUND);
    const shapes = frame(plan, t);
    const lights = heads(shapes);
    if (lights.length !== (now >= START && now < ARRIVE ? 1 : 0)) wrongCount += 1;
    const closed = gateIs(shapes, "quiet");
    if (gateIs(shapes, "accent")) opened[n] = true;
    if (lights.length === 1) {
      const x = lights[0].n[1];
      if (x < lastX) backwards += 1;
      lastX = x;
      if (Math.abs(x - plan.gate.x) < plan.gateSize) closed ? (slipped += 1) : (passed += 1);
      if (closed && now >= WAIT && now < OPEN && x < plan.gate.x - plan.gateSize) waited += 1;
    } else lastX = 0;
    const box = shapes.find((s) => s.kind === "stroke" && s.n[0] === "roundRect" && s.n[1] === plan.people.x);
    if (box) now < ARRIVE ? (boxEarly += 1) : (boxLit[n] = Math.max(boxLit[n], box.alpha));
  }
  check(`${width} px: one light, from the idea to the people, never two`, wrongCount === 0 && backwards === 0);
  check(`${width} px: it is never in the gate while that is closed`, slipped === 0 && passed > 0);
  check(`${width} px: it waits before the closed gate (${(waited / 240).toFixed(1)} s)`, waited / 240 > 1);
  check(`${width} px: the gate opens in every round`, opened.every(Boolean));
  check(`${width} px: the last box lights up after that, not before`, boxEarly === 0 && boxLit.every((a) => a > 0.95));
}
process.exit(failed ? 1 : 0);
