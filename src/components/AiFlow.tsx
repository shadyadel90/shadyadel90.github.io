import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { withAi } from "../data/portfolio";
import { drawFlow, layOut, type FlowColours, type FlowLayout, type Point } from "../lib/flow";
import { useMotion } from "../lib/useMotion";
import "./ai-flow.css";

const { picture } = withAi;

function Person({ x, y }: Point) {
  return (
    <>
      <circle cx={x} cy={y - 4} r={3.6} />
      <path d={`M${x - 7} ${y + 9}a7 6.5 0 0 1 14 0`} />
    </>
  );
}

/** Everything that stands still. */
function Drawing({ plan }: { plan: FlowLayout }) {
  const { small, idea, ideaSize, chip, chipSize, gate, person, personSize, people } = plan;
  const half = chipSize / 2;
  const inner = small ? 6 : 10;
  const legs = plan.legs
    .map(
      (off) =>
        `M${chip.x - half - 5} ${chip.y + off}h5M${chip.x + half} ${chip.y + off}h5` +
        `M${chip.x + off} ${chip.y - half - 5}v5M${chip.x + off} ${chip.y + half}v5`,
    )
    .join("");

  return (
    <svg
      width={plan.width}
      height={plan.height}
      viewBox={`0 0 ${plan.width} ${plan.height}`}
      role="img"
      aria-label={picture.alt}
    >
      <g className="flow-line">
        <path d={`M${idea.x} ${idea.y}H${people.x}`} />
        <path d={`M${gate.x} ${person.y + personSize}V${gate.y - plan.gateSize - plan.gateStep - 4}`} />
        <path d={legs} />
      </g>
      <g className="flow-box">
        <rect x={idea.x - ideaSize / 2} y={idea.y - ideaSize / 2} width={ideaSize} height={ideaSize} />
        <rect x={chip.x - half} y={chip.y - half} width={chipSize} height={chipSize} rx={7} />
        <rect
          x={chip.x - half + inner}
          y={chip.y - half + inner}
          width={chipSize - 2 * inner}
          height={chipSize - 2 * inner}
          rx={3}
          className="flow-inner"
        />
        <circle cx={person.x} cy={person.y} r={personSize} />
        <rect {...people} rx={7} />
      </g>
      <g className="flow-person">
        <Person {...person} />
        {plan.crowd.map((off) => (
          <Person key={off} x={people.x + people.width / 2 + off} y={gate.y - 1} />
        ))}
      </g>
      <g className={small ? "flow-words is-small" : "flow-words"}>
        {[idea.x, chip.x, gate.x, people.x + people.width / 2].map((x, i) => (
          <text key={x} y={plan.words} textAnchor="middle">
            {(small ? picture.steps[i].split("\n") : [picture.steps[i].replace("\n", " ")]).map((line, n) => (
              <tspan key={line} x={x} dy={n * 18}>
                {line}
              </tspan>
            ))}
          </text>
        ))}
      </g>
    </svg>
  );
}

/** How a piece of work goes: my idea, AI helps, I check, and only then people use it. */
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
