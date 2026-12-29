/**
 * The AI picture: where everything stands, when every light moves, and how it is drawn.
 * Lines, boxes and words are an SVG that never changes. Only what moves is drawn here,
 * on a canvas over it, so a frame costs very little.
 */

export interface Point {
  x: number;
  y: number;
}

/** A wire: straight pieces with right angles. */
interface Wire {
  points: Point[];
  length: number;
}

export interface FlowLayout {
  tall: boolean;
  width: number;
  height: number;
  /** The five jobs, in the order of the labels. */
  jobs: Point[];
  wires: Wire[];
  chip: Point;
  chipSize: number;
  /** The five small places in the chip where the lights gather. */
  pips: Point[];
  /** From the chip, through the gate, to the last box. */
  out: Wire;
  gate: Point;
  person: Point;
  /** From the person to the gate. */
  word: Wire;
  live: { x: number; y: number; width: number; height: number };
}

export const JOB_SIZE = 10;
export const PERSON_SIZE = 17;
export const GATE_SIZE = 24;
/** How far each half of the gate steps aside. */
const GATE_STEP = 9;
/** From this width on it runs from left to right. */
const WIDE = 640;

function wire(...points: Point[]): Wire {
  let length = 0;
  for (let i = 1; i < points.length; i += 1) {
    length += Math.abs(points[i].x - points[i - 1].x) + Math.abs(points[i].y - points[i - 1].y);
  }
  return { points, length };
}

export function trace({ points }: Wire): string {
  return `M${points.map(({ x, y }) => `${x} ${y}`).join("L")}`;
}

/**
 * Drawn once, along `a` (the way the lights go) and `b` (across it), and turned for a phone.
 * The wires never cross: the further out a job stands, the later its wire turns.
 */
export function layOut(width: number): FlowLayout {
  const tall = width < WIDE;
  const at = (a: number, b: number): Point =>
    tall ? { x: Math.round(b), y: Math.round(a) } : { x: Math.round(a), y: Math.round(b) };

  const span = tall ? 0 : Math.min(width - 72, 1080);
  const start = tall ? 0 : (width - span) / 2;
  const middle = tall ? width / 2 : 204;
  // On a phone the jobs share its width; the names must not touch.
  const row = Math.min(width, 420);
  const across = tall
    ? [0.105, 0.305, 0.535, 0.72, 0.895].map((part) => middle + (part - 0.5) * row)
    : [72, 128, 220, 276, 332];
  const turns = tall ? [120, 98, 98, 109, 120] : [0.7, 0.5, 0.38, 0.54, 0.7];

  const jobA = tall ? 66 : start + 74;
  const chipSize = tall ? 126 : 140;
  const chipA = tall ? 250 : start + span * 0.47;
  const gateA = tall ? 436 : start + span * 0.73;
  const boxA = tall ? 532 : start + span - 92;
  const personB = tall ? middle + row / 2 - 48 : 66;
  const chipIn = chipA - chipSize / 2;

  const jobs = across.map((b) => at(jobA, b));
  const wires = across.map((b, i) => {
    const port = middle + (i - 2) * (tall ? 22 : 24);
    const turn = tall ? turns[i] + 16 : jobA + (chipIn - jobA) * turns[i];
    return wire(at(jobA + JOB_SIZE / 2, b), at(turn, b), at(turn, port), at(chipIn - 5, port));
  });
  const chip = at(chipA, middle);
  const gate = at(gateA, middle);
  const side = tall ? 1 : -1;

  return {
    tall,
    width,
    height: tall ? 612 : 408,
    jobs,
    wires,
    chip,
    chipSize,
    pips: [-2, -1, 0, 1, 2].map((i) => ({ x: chip.x + i * 13, y: chip.y + 20 })),
    out: wire(at(chipA + chipSize / 2 + 5, middle), at(boxA, middle)),
    gate,
    person: at(gateA, personB),
    word: wire(
      at(gateA, personB - side * PERSON_SIZE),
      at(gateA, middle + side * (GATE_SIZE + GATE_STEP + 4)),
    ),
    live: tall
      ? { x: Math.round(middle) - 48, y: boxA, width: 96, height: 50 }
      : { x: Math.round(boxA), y: middle - 25, width: 92, height: 50 },
  };
}

/* ------------------------------------------------------------- the clock -- */
/** One round. The next round's first lights leave while this one's pass the gate. */
const ROUND = 9.6;
/** When each job sends, and its place in the row at the gate. */
const SEND = [0.3, 1.9, 1.1, 3.5, 2.7];
const PLACE = [0, 2, 1, 4, 3];
const TRAVEL = 1.8;
/** The chip lets the lights go once all five are in. */
const LEAVE = 5.6;
const LEAVE_EACH = 0.3;
const TO_GATE = 1.2;
const WORD = 8.35;
const WORD_TRAVEL = 0.8;
const OPEN = WORD + WORD_TRAVEL;
const PASS = OPEN + 0.35;
const PASS_EACH = 0.22;
const TO_LIVE = 1.1;
const CLOSE = 11.2;
const GATE_MOVE = 0.4;
/** A light may start in one round and arrive in the next. */
const ROUNDS_AT_ONCE = 2;
const AFTERGLOW = 1.2;
/** Between two lights that wait. */
const QUEUE = 14;
const TAIL = 30;
const TAIL_PIECES = 6;

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const ease = (n: number) => {
  const t = clamp(n);
  return t * t * (3 - 2 * t);
};
/** 1 at the moment itself, then fading. 0 before it. */
const glow = (since: number, lasts = AFTERGLOW) =>
  since < 0 || since > lasts ? 0 : (1 - since / lasts) ** 2;

export interface FlowColours {
  accent: string;
  quiet: string;
  ground: string;
}

const spot: Point = { x: 0, y: 0 };

/** The place `far` along a wire, put into `spot`. */
function along({ points }: Wire, far: number) {
  let left = Math.max(0, far);
  for (let i = 1; i < points.length; i += 1) {
    const from = points[i - 1];
    const to = points[i];
    const piece = Math.abs(to.x - from.x) + Math.abs(to.y - from.y);
    if (left <= piece || i === points.length - 1) {
      const part = piece === 0 ? 0 : Math.min(1, left / piece);
      spot.x = from.x + (to.x - from.x) * part;
      spot.y = from.y + (to.y - from.y) * part;
      return;
    }
    left -= piece;
  }
}

function dot(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

/** A light with a short tail. `pull` is 0 for one that waits. */
function light(ctx: CanvasRenderingContext2D, on: Wire, far: number, pull: number) {
  if (pull > 0.02) {
    ctx.lineWidth = 1.75;
    const piece = (TAIL * pull) / TAIL_PIECES;
    for (let i = 0; i < TAIL_PIECES; i += 1) {
      const head = far - i * piece;
      if (head <= 0) break;
      ctx.globalAlpha = 0.75 * (1 - i / TAIL_PIECES) ** 1.6;
      ctx.beginPath();
      along(on, head);
      ctx.moveTo(spot.x, spot.y);
      along(on, head - piece);
      ctx.lineTo(spot.x, spot.y);
      ctx.stroke();
    }
  }
  along(on, far);
  ctx.globalAlpha = 0.12;
  dot(ctx, spot.x, spot.y, 6.5);
  ctx.globalAlpha = 1;
  dot(ctx, spot.x, spot.y, 2.6);
}

function ring(ctx: CanvasRenderingContext2D, at: Point, from: number, since: number) {
  if (since < 0 || since > AFTERGLOW) return;
  const t = since / AFTERGLOW;
  ctx.globalAlpha = 0.6 * (1 - t) ** 1.5;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.arc(at.x, at.y, from + 12 * (1 - (1 - t) ** 2), 0, Math.PI * 2);
  ctx.stroke();
}

function gate(
  ctx: CanvasRenderingContext2D,
  { gate: at, tall }: FlowLayout,
  open: number,
  { accent, quiet, ground }: FlowColours,
) {
  ctx.lineWidth = 1.5;
  ctx.lineJoin = "round";
  ctx.fillStyle = ground;
  for (const side of [-1, 1]) {
    const step = side * open * GATE_STEP;
    const tip = side * GATE_SIZE + step;
    ctx.beginPath();
    if (tall) {
      ctx.moveTo(at.x + step, at.y - GATE_SIZE);
      ctx.lineTo(at.x + tip, at.y);
      ctx.lineTo(at.x + step, at.y + GATE_SIZE);
    } else {
      ctx.moveTo(at.x - GATE_SIZE, at.y + step);
      ctx.lineTo(at.x, at.y + tip);
      ctx.lineTo(at.x + GATE_SIZE, at.y + step);
    }
    ctx.globalAlpha = 1;
    ctx.fill();
    ctx.globalAlpha = 1 - open;
    ctx.strokeStyle = quiet;
    ctx.stroke();
    ctx.globalAlpha = open;
    ctx.strokeStyle = accent;
    ctx.stroke();
  }
  // Closed: a bar across the way.
  ctx.globalAlpha = 1 - open;
  ctx.strokeStyle = quiet;
  ctx.beginPath();
  ctx.moveTo(at.x - (tall ? 8 : 0), at.y - (tall ? 0 : 8));
  ctx.lineTo(at.x + (tall ? 8 : 0), at.y + (tall ? 0 : 8));
  ctx.stroke();
  ctx.strokeStyle = accent;
  ctx.fillStyle = accent;
}

/** One frame. `still` is the finished picture: everything through, the gate open. */
export function drawFlow(
  ctx: CanvasRenderingContext2D,
  plan: FlowLayout,
  colours: FlowColours,
  time: number,
  still: boolean,
) {
  const { accent } = colours;
  const { jobs, wires, pips, person, live, out, word } = plan;
  ctx.clearRect(0, 0, plan.width, plan.height);
  ctx.lineCap = "round";
  ctx.strokeStyle = accent;
  ctx.fillStyle = accent;

  const now = time % ROUND;
  let open = still ? 1 : 0;
  let arrived = still ? 0.8 : 0;
  let asked = still ? 0.8 : 0;
  if (!still) {
    for (let n = 0; n < ROUNDS_AT_ONCE; n += 1) {
      const t = now + n * ROUND;
      open = Math.max(open, ease((t - OPEN) / GATE_MOVE) - ease((t - CLOSE) / GATE_MOVE));
      for (let i = 0; i < jobs.length; i += 1) {
        arrived = Math.max(arrived, glow(t - PASS - PASS_EACH * i - TO_LIVE));
      }
      asked = Math.max(asked, t < WORD ? 0 : t < OPEN ? 1 : glow(t - OPEN, 2));
    }
  }

  gate(ctx, plan, open, colours);

  const half = JOB_SIZE / 2;
  for (let i = 0; i < jobs.length; i += 1) {
    const at = jobs[i];
    let lit = still ? 0.8 : 0;
    let held = still ? 1 : 0;
    const place = PLACE[i];
    const leave = LEAVE + LEAVE_EACH * place;
    const pass = PASS + PASS_EACH * place;
    const gateFar = Math.abs(plan.gate.x - out.points[0].x) + Math.abs(plan.gate.y - out.points[0].y);
    const wait = gateFar - GATE_SIZE - 12 - QUEUE * place;
    for (let n = 0; n < ROUNDS_AT_ONCE && !still; n += 1) {
      const t = now + n * ROUND;
      const sent = t - SEND[i];
      lit = Math.max(lit, glow(sent));
      ring(ctx, at, half + 2, sent);
      if (sent >= 0 && sent < TRAVEL) {
        light(ctx, wires[i], wires[i].length * (sent / TRAVEL), Math.min(1, sent * 4));
      } else if (sent >= TRAVEL && t < leave) {
        held = Math.max(held, clamp((sent - TRAVEL) * 5));
      } else if (t >= leave && t < pass) {
        const part = clamp((t - leave) / TO_GATE);
        // It slows down as it reaches the row, and its tail with it.
        light(ctx, out, wait * (1 - (1 - part) ** 2), 1 - part);
      } else if (t >= pass && t < pass + TO_LIVE) {
        const part = (t - pass) / TO_LIVE;
        light(ctx, out, wait + (out.length - wait) * part ** 1.4, Math.min(1, part * 4));
      }
    }
    if (lit > 0) {
      ctx.globalAlpha = lit;
      ctx.fillRect(at.x - half, at.y - half, JOB_SIZE, JOB_SIZE);
    }
    if (held > 0) {
      ctx.globalAlpha = held;
      dot(ctx, pips[place].x, pips[place].y, 3);
    }
  }

  if (asked > 0) {
    ctx.globalAlpha = asked;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(person.x, person.y, PERSON_SIZE, 0, Math.PI * 2);
    ctx.stroke();
  }
  const said = now - WORD;
  if (!still) ring(ctx, person, PERSON_SIZE, said);
  if (!still && said >= 0 && said < WORD_TRAVEL) {
    light(ctx, word, word.length * (said / WORD_TRAVEL), Math.min(1, said * 4));
  }

  if (arrived > 0) {
    ctx.globalAlpha = arrived;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(live.x, live.y, live.width, live.height, 7);
    ctx.stroke();
    ctx.globalAlpha = arrived * 0.1;
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
