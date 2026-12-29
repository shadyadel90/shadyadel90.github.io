/** Checks the AI picture's timing without a browser: node design/calm-motion/tools/loop.mjs */
import { GATE_SIZE, drawFlow, layOut } from "../../../src/lib/flow.ts";

const ROUND = 9.6;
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

/** The lights' heads: small full circles that are not the chip's five places. */
const heads = (shapes) =>
  shapes.filter(({ kind, n }) => kind === "fill" && n[0] === "arc" && n[3] === 2.6).map(({ n }) => ({ x: n[1], y: n[2] }));

let failed = 0;
const check = (name, good) => {
  console.log(`${good ? "PASS" : "FAIL"}  ${name}`);
  if (!good) failed += 1;
};

for (const width of [340, 686, 1294]) {
  const plan = layOut(width);
  const end = frame(plan, ROUND - 1e-6);
  const start = frame(plan, ROUND);
  const near = (a, b) => typeof a !== "number" || Math.abs(a - b) < 0.01;
  check(
    `${width} px: the end of a round is its beginning`,
    end.length === start.length &&
      end.every((s, i) => Math.abs(s.alpha - start[i].alpha) < 0.01 && s.n.every((v, j) => near(v, start[i].n[j]))),
  );

  const way = plan.tall ? "y" : "x";
  const across = plan.tall ? "x" : "y";
  let slipped = 0;
  let mostWaiting = 0;
  let passed = 0;
  for (let t = 0; t < ROUND; t += 1 / 120) {
    const shapes = frame(plan, t);
    const closed = shapes.some(({ kind, colour, alpha, n }) => kind === "stroke" && colour === "quiet" && alpha > 0.99 && n.length === 6);
    const onWay = heads(shapes).filter((p) => p[across] === plan.gate[across] && p[way] > plan.chip[way]);
    const inGate = onWay.filter((p) => Math.abs(p[way] - plan.gate[way]) < GATE_SIZE);
    if (closed && inGate.length > 0) slipped += 1;
    if (inGate.length > 0) passed += 1;
    if (closed) mostWaiting = Math.max(mostWaiting, onWay.filter((p) => p[way] < plan.gate[way]).length);
  }
  check(`${width} px: no light is in the gate while it is closed`, slipped === 0 && passed > 0);
  check(`${width} px: all five wait before it (${mostWaiting})`, mostWaiting === 5);
}
process.exit(failed ? 1 : 0);
