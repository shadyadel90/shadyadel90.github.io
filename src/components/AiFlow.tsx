import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { withAi } from "../data/portfolio";
import {
  JOB_SIZE,
  PERSON_SIZE,
  drawFlow,
  layOut,
  trace,
  type FlowColours,
  type FlowLayout,
} from "../lib/flow";
import { useMotion } from "../lib/useMotion";
import "./ai-flow.css";

const { picture } = withAi;
/** The jobs come in two groups; dashes join the ones of a group. */
const JOINED = [
  [0, 1],
  [2, 3],
  [3, 4],
];
/** The chip's short legs, counted from its middle. */
const LEGS = [-2, -1, 0, 1, 2];

/** Everything that stands still. */
function Drawing({ plan }: { plan: FlowLayout }) {
  const { tall, jobs, wires, chip, chipSize, pips, out, gate, person, word, live } = plan;
  const half = chipSize / 2;
  const legs = LEGS.map((i) => {
    const off = i * (tall ? 22 : 24);
    return tall
      ? `M${chip.x + off} ${chip.y - half - 5}v5M${chip.x + off} ${chip.y + half}v5` +
          `M${chip.x - half - 5} ${chip.y + off}h5M${chip.x + half} ${chip.y + off}h5`
      : `M${chip.x - half - 5} ${chip.y + off}h5M${chip.x + half} ${chip.y + off}h5` +
          `M${chip.x + off} ${chip.y - half - 5}v5M${chip.x + off} ${chip.y + half}v5`;
  }).join("");

  return (
    <svg
      width={plan.width}
      height={plan.height}
      viewBox={`0 0 ${plan.width} ${plan.height}`}
      role="img"
      aria-label={picture.alt}
    >
      <g className="flow-line">
        {wires.map((wire, i) => (
          <path key={picture.jobs[i]} d={trace(wire)} />
        ))}
        <path d={trace(out)} />
        <path d={trace(word)} />
        <path d={legs} />
      </g>
      <g className="flow-line flow-dash">
        {JOINED.map(([a, b]) => (
          <path
            key={a}
            d={
              tall
                ? `M${jobs[a].x + JOB_SIZE / 2 + 5} ${jobs[a].y}H${jobs[b].x - JOB_SIZE / 2 - 5}`
                : `M${jobs[a].x} ${jobs[a].y + JOB_SIZE / 2 + 5}V${jobs[b].y - JOB_SIZE / 2 - 5}`
            }
          />
        ))}
      </g>
      <g className="flow-box">
        {jobs.map(({ x, y }, i) => (
          <rect
            key={picture.jobs[i]}
            x={x - JOB_SIZE / 2}
            y={y - JOB_SIZE / 2}
            width={JOB_SIZE}
            height={JOB_SIZE}
          />
        ))}
        <rect x={chip.x - half} y={chip.y - half} width={chipSize} height={chipSize} rx={7} />
        <rect
          x={chip.x - half + 9}
          y={chip.y - half + 9}
          width={chipSize - 18}
          height={chipSize - 18}
          rx={3}
          className="flow-inner"
        />
        {pips.map(({ x, y }) => (
          <circle key={x} cx={x} cy={y} r={3} className="flow-inner" />
        ))}
        <circle cx={person.x} cy={person.y} r={PERSON_SIZE} />
        <rect {...live} rx={7} />
      </g>
      <g className="flow-person">
        <circle cx={person.x} cy={person.y - 4} r={3.6} />
        <path d={`M${person.x - 7} ${person.y + 9}a7 6.5 0 0 1 14 0`} />
      </g>
      <g className="flow-words">
        {jobs.map(({ x, y }, i) => (
          <text
            key={picture.jobs[i]}
            x={tall ? x : x - JOB_SIZE / 2 - 16}
            y={tall ? y - 20 : y + 5.5}
            textAnchor={tall ? "middle" : "end"}
          >
            {picture.jobs[i]}
          </text>
        ))}
        <text x={chip.x} y={chip.y + 1} textAnchor="middle">
          {picture.agents}
        </text>
        <text
          x={tall ? gate.x - 42 : gate.x}
          y={tall ? gate.y + 5.5 : gate.y + 58}
          textAnchor={tall ? "end" : "middle"}
        >
          {picture.check}
        </text>
        <text x={live.x + live.width / 2} y={live.y + live.height / 2 + 5.5} textAnchor="middle">
          {picture.live}
        </text>
      </g>
    </svg>
  );
}

/** How a piece of work goes: planned, built by agents, checked by me, and only then live. */
export function AiFlow() {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const colours = useRef<FlowColours | null>(null);
  const [plan, setPlan] = useState<FlowLayout | null>(null);

  const draw = useCallback(
    (time: number, still: boolean) => {
      const ctx = canvas.current?.getContext("2d");
      if (ctx && plan && colours.current) drawFlow(ctx, plan, colours.current, time, still);
    },
    [plan],
  );
  const redraw = useMotion(box, draw);

  // Measured before the first paint, so that nothing below it jumps.
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => {
      const width = el.clientWidth;
      if (width > 0) setPlan((old) => (old?.width === width ? old : layOut(width)));
    };
    const style = getComputedStyle(el);
    const colour = (name: string) => style.getPropertyValue(name).trim();
    colours.current = {
      accent: colour("--accent"),
      quiet: colour("--quiet"),
      ground: colour("--ground"),
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    const el = canvas.current;
    if (!el || !plan) return;
    // Three dots for every point look the same as two, and cost twice the work.
    const sharp = Math.min(2, window.devicePixelRatio || 1);
    el.width = Math.round(plan.width * sharp);
    el.height = Math.round(plan.height * sharp);
    el.getContext("2d")?.setTransform(sharp, 0, 0, sharp, 0, 0);
    redraw();
  }, [plan, redraw]);

  return (
    <div ref={box} className="flow-panel" style={plan ? { height: plan.height + 2 } : undefined}>
      {plan && <Drawing plan={plan} />}
      <canvas ref={canvas} aria-hidden="true" />
    </div>
  );
}
