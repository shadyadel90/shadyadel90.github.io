/**
 * The AI picture: where everything stands, when the light moves, and how it is drawn.
 * Lines, boxes and words are an SVG that never changes. Only what moves is drawn here,
 * on a canvas over it, so a frame costs very little.
 */

export interface Point {
  x: number;
  y: number;
}

/** Four steps in one row, from left to right, on every screen. */
export interface FlowLayout {
  /** Too narrow for a long label on one line. */
  small: boolean;
  width: number;
  height: number;
  idea: Point;
  ideaSize: number;
  chip: Point;
  chipSize: number;
  /** The chip's short legs, counted from its middle. */
  legs: number[];
  gate: Point;
  gateSize: number;
  /** How far each half of the gate steps aside. */
  gateStep: number;
  person: Point;
  personSize: number;
  people: { x: number; y: number; width: number; height: number };
  /** Where the people stand in the last box, counted from its middle. */
  crowd: number[];
  /** The first line of every label. */
  words: number;
}

/** From this width on everything is drawn larger. */
const WIDE = 640;

export function layOut(width: number): FlowLayout {
  const small = width < WIDE;
  const span = Math.min(width, 1160);
  const row = small ? 100 : 150;
  const at = (i: number): Point => ({
    x: Math.round((width - span) / 2 + (span * (i + 0.5)) / 4),
    y: row,
  });
  const gate = at(2);
  const last = at(3);
  const box = small ? { width: 46, height: 38 } : { width: 100, height: 58 };

  return {
    small,
    width,
    height: small ? 192 : 272,
    idea: at(0),
    ideaSize: small ? 14 : 18,
    chip: at(1),
    chipSize: small ? 42 : 84,
    legs: small ? [-12, 0, 12] : [-28, -14, 0, 14, 28],
    gate,
    gateSize: small ? 15 : 24,
    gateStep: small ? 6 : 9,
    person: { x: gate.x, y: small ? 40 : 58 },
    personSize: small ? 15 : 18,
    people: { x: last.x - box.width / 2, y: last.y - box.height / 2, ...box },
    crowd: small ? [-9, 9] : [-24, 0, 24],
    words: row + (small ? 48 : 84),
  };
}

/* ------------------------------------------------------------- the clock -- */
/** One round, in seconds. Everything comes to rest before it ends, so the next one starts clean. */
export const ROUND = 9.2;
export const START = 0.5;
const TO_CHIP = 1.6;
/** AI holds the light for a moment. */
const LEAVE = 3.2;
const TO_GATE = 1.5;
/** From here the light stands before the closed gate. */
export const WAIT = LEAVE + TO_GATE;
const ASK = 5;
export const OPEN = 6;
const PASS = OPEN + 0.35;
const TO_PEOPLE = 1.1;
export const ARRIVE = PASS + TO_PEOPLE;
const CLOSE = 7.6;
const GATE_MOVE = 0.4;
const AFTERGLOW = 1.2;
const TAIL = 30;
const TAIL_PIECES = 6;

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const ease = (n: number) => {
  const t = clamp(n);
  return t * t * (3 - 2 * t);
};
/** Lights up at `from`, and fades from `until` on. */
const shine = (t: number, from: number, until: number) =>
  ease((t - from) / 0.25) * (1 - ease((t - until) / 0.95));

export interface FlowColours {
  accent: string;
  quiet: string;
  ground: string;
}

function dot(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

/** The light, with a short tail back to `from`. `pull` is 0 when it stands. */
function light(ctx: CanvasRenderingContext2D, x: number, y: number, from: number, pull: number) {
  if (pull > 0.02) {
    ctx.lineWidth = 1.75;
    const piece = (TAIL * pull) / TAIL_PIECES;
    for (let i = 0; i < TAIL_PIECES; i += 1) {
      const head = x - i * piece;
      if (head <= from) break;
      ctx.globalAlpha = 0.75 * (1 - i / TAIL_PIECES) ** 1.6;
      ctx.beginPath();
      ctx.moveTo(head, y);
      ctx.lineTo(Math.max(from, head - piece), y);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 0.12;
  dot(ctx, x, y, 6.5);
  ctx.globalAlpha = 1;
  dot(ctx, x, y, 2.6);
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
  { gate: at, gateSize: size, gateStep }: FlowLayout,
  open: number,
  { accent, quiet, ground }: FlowColours,
) {
  ctx.lineWidth = 1.5;
  ctx.lineJoin = "round";
  ctx.fillStyle = ground;
  for (const side of [-1, 1]) {
    const step = side * open * gateStep;
    ctx.beginPath();
    ctx.moveTo(at.x - size, at.y + step);
    ctx.lineTo(at.x, at.y + side * size + step);
    ctx.lineTo(at.x + size, at.y + step);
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
  ctx.moveTo(at.x, at.y - size / 3);
  ctx.lineTo(at.x, at.y + size / 3);
  ctx.stroke();
  ctx.strokeStyle = accent;
  ctx.fillStyle = accent;
}

/** A box that is lit: its line, and a little of its inside. */
function litBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  lit: number,
) {
  if (lit <= 0) return;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 7);
  ctx.globalAlpha = lit;
  ctx.stroke();
  ctx.globalAlpha = lit * 0.14;
  ctx.fill();
}

/** One frame. `still` is the finished picture: the gate open, and people use it. */
export function drawFlow(
  ctx: CanvasRenderingContext2D,
  plan: FlowLayout,
  colours: FlowColours,
  time: number,
  still: boolean,
) {
  const { accent } = colours;
  const { idea, ideaSize, chip, chipSize, person, personSize, people } = plan;
  ctx.clearRect(0, 0, plan.width, plan.height);
  ctx.lineCap = "round";
  ctx.strokeStyle = accent;
  ctx.fillStyle = accent;

  const t = time % ROUND;
  gate(ctx, plan, still ? 1 : ease((t - OPEN) / GATE_MOVE) - ease((t - CLOSE) / GATE_MOVE), colours);

  const lit = still ? 0.8 : shine(t, START - 0.25, START);
  if (lit > 0) {
    ctx.globalAlpha = lit;
    ctx.fillRect(idea.x - ideaSize / 2, idea.y - ideaSize / 2, ideaSize, ideaSize);
  }
  const half = chipSize / 2;
  litBox(ctx, chip.x - half, chip.y - half, chipSize, chipSize, still ? 0.8 : shine(t, START + TO_CHIP - 0.25, LEAVE));
  litBox(ctx, people.x, people.y, people.width, people.height, still ? 0.8 : shine(t, ARRIVE, ARRIVE + 0.7));

  const asked = still ? 0.8 : shine(t, ASK, OPEN);
  if (asked > 0) {
    ctx.globalAlpha = asked;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(person.x, person.y, personSize, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (!still) {
    ring(ctx, idea, ideaSize / 2 + 2, t - START);
    ring(ctx, person, personSize, t - ASK);
    // The one light: idea, chip, wait, last box.
    const from = idea.x + ideaSize / 2;
    const wait = plan.gate.x - plan.gateSize - 9;
    if (t >= START && t < LEAVE) {
      const part = clamp((t - START) / TO_CHIP);
      light(ctx, from + (chip.x - from) * ease(part), idea.y, from, 4 * part * (1 - part));
    } else if (t >= LEAVE && t < PASS) {
      // It slows down as it reaches the gate, and its tail with it.
      const part = clamp((t - LEAVE) / TO_GATE);
      light(ctx, chip.x + (wait - chip.x) * ease(part), idea.y, from, 4 * part * (1 - part));
    } else if (t >= PASS && t < ARRIVE) {
      const part = (t - PASS) / TO_PEOPLE;
      light(ctx, wait + (people.x - wait) * part ** 1.4, idea.y, from, Math.min(1, part * 4));
    }
  }
  ctx.globalAlpha = 1;
}
