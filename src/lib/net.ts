/**
 * The quiet net behind the first screen: hollow squares at three depths, joined by
 * thin lines, drifting as if a camera moved gently. Small lights run along a few lines.
 *
 * Every depth is an endless sheet: what leaves on one side comes back on the other,
 * beyond the edge, so nothing appears or disappears where it can be seen.
 */

export interface NetColors {
  ground: string;
  line: string;
  quiet: string;
  accent: string;
}

/** A place where the net steps back: `level` of its strength is left inside. */
export interface QuietZone {
  left: number;
  top: number;
  right: number;
  bottom: number;
  level: number;
  /** Over this many pixels it comes back. */
  feather: number;
}

interface Depth {
  size: number;
  /** Room for one square; the net is this open. */
  cell: number;
  /** Pixels a second. */
  speed: number;
  square: number;
  link: number;
  width: number;
}

/** From far to near. */
const DEPTHS: Depth[] = [
  { size: 6, cell: 150, speed: 1.8, square: 0.2, link: 0.55, width: 0.75 },
  { size: 7, cell: 185, speed: 3.6, square: 0.36, link: 0.85, width: 1 },
  { size: 9, cell: 250, speed: 6.5, square: 0.55, link: 1, width: 1 },
];
/** The way the camera looks: a little up and to the side. */
const DRIFT_X = -0.94;
const DRIFT_Y = -0.34;
/** A sheet is at least this high, so that a growing first screen keeps the same net. */
const SHEET = 2400;

const PULSES = 5;
const PULSE_SPEED = 95;
const TRAIL = 46;
const TRAIL_STEPS = 6;
const HOPS = 3;
const GO_ON = 0.6;
/** A square that was reached stays lit this long. */
const GLOW = 1.1;
/** How loud the net is at each place is kept for squares of this many pixels. */
const COARSE = 8;
/**
 * Lines are drawn in pieces, each as loud as its place, and pieces that are equally loud
 * are drawn together. That is far lighter than laying a mask over the whole picture.
 * A piece holds one whole dash and gap (4 + 5), so a dashed line stays even.
 */
const PIECE = 9;
const STEPS = 16;
/** Lights look for a line in the open first, and never run where the net is quieter than this. */
const OPEN = 0.6;
const LOUD_ENOUGH = 0.2;
const TRIES = 90;

const DASH = [4, 5];
const NO_DASH: number[] = [];

interface Sheet {
  depth: Depth;
  width: number;
  height: number;
  /** How far beyond the edge things turn around: longer than any line. */
  margin: number;
  count: number;
  baseX: Float32Array;
  baseY: Float32Array;
  x: Float32Array;
  y: Float32Array;
  /** 0 to 1, how long a square stays lit. */
  lit: Float32Array;
  links: Link[];
  /** The lines that touch each square. */
  touching: Link[][];
}

interface Link {
  from: number;
  to: number;
  dx: number;
  dy: number;
  length: number;
  dashed: boolean;
}

interface Pulse {
  wait: number;
  sheet: Sheet | null;
  link: Link | null;
  back: boolean;
  /** The line it came from, for the end of its trail. */
  before: Link | null;
  beforeBack: boolean;
  gone: number;
  hops: number;
  arrived: boolean;
}

/** The same numbers every time, so the still picture is always the same one. */
function randomFrom(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const wrap = (value: number, size: number) => ((value % size) + size) % size;

function makeSheet(depth: Depth, width: number, height: number, random: () => number): Sheet {
  const margin = Math.ceil(depth.cell * 1.9);
  const sheetWidth = width + 2 * margin;
  const sheetHeight = Math.max(SHEET, height) + 2 * margin;
  const columns = Math.max(3, Math.round(sheetWidth / depth.cell));
  const rows = Math.max(3, Math.round(sheetHeight / depth.cell));
  const count = columns * rows;
  const baseX = new Float32Array(count);
  const baseY = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    baseX[i] = (((i % columns) + 0.14 + random() * 0.72) * sheetWidth) / columns;
    baseY[i] = ((Math.floor(i / columns) + 0.14 + random() * 0.72) * sheetHeight) / rows;
  }

  const links: Link[] = [];
  const touching: Link[][] = Array.from({ length: count }, () => []);
  const join = (from: number, to: number) => {
    // The short way round the sheet.
    const dx = wrap(baseX[to] - baseX[from] + sheetWidth / 2, sheetWidth) - sheetWidth / 2;
    const dy = wrap(baseY[to] - baseY[from] + sheetHeight / 2, sheetHeight) - sheetHeight / 2;
    const link = { from, to, dx, dy, length: Math.hypot(dx, dy), dashed: random() < 0.36 };
    links.push(link);
    touching[from].push(link);
    touching[to].push(link);
  };
  for (let i = 0; i < count; i++) {
    const column = i % columns;
    const row = Math.floor(i / columns);
    if (random() < 0.62) join(i, row * columns + ((column + 1) % columns));
    if (random() < 0.5) join(i, ((row + 1) % rows) * columns + column);
  }

  return {
    depth,
    width: sheetWidth,
    height: sheetHeight,
    margin,
    count,
    baseX,
    baseY,
    x: new Float32Array(count),
    y: new Float32Array(count),
    lit: new Float32Array(count),
    links,
    touching,
  };
}

export class Net {
  private width = 0;
  private height = 0;
  private scale = 1;
  private sheets: Sheet[] = [];
  private sheetsHeight = 0;
  private pulses: Pulse[] = [];
  private random = randomFrom(7);
  private time = 0;
  private columns = 1;
  /** Pieces waiting to be drawn, four numbers each, by loudness. Used again every frame. */
  private pieces: number[][] = Array.from({ length: STEPS + 1 }, () => []);
  private levels = new Uint8ClampedArray(0);

  constructor(
    private context: CanvasRenderingContext2D,
    private colors: NetColors,
    /** Which part of the picture is on the screen, from top to bottom. */
    private seen: () => [number, number],
  ) {}

  resize(width: number, height: number, scale: number) {
    if (width !== this.width || height > this.sheetsHeight) {
      const random = randomFrom(20);
      this.sheets = DEPTHS.map((depth) => makeSheet(depth, width, height, random));
      this.sheetsHeight = Math.max(SHEET, height);
      this.pulses = Array.from({ length: PULSES }, (_, i) => ({
        wait: 0.2 + i * 0.55,
        sheet: null,
        link: null,
        back: false,
        before: null,
        beforeBack: false,
        gone: 0,
        hops: 0,
        arrived: false,
      }));
    }
    this.width = width;
    this.height = height;
    this.scale = scale;
  }

  /** Where the net is quiet. It ends softly before `end`. */
  hush(zones: QuietZone[], fade: number) {
    const columns = Math.max(1, Math.ceil(this.width / COARSE));
    const rows = Math.max(1, Math.ceil(this.height / COARSE));
    this.columns = columns;
    this.levels = new Uint8ClampedArray(columns * rows);
    for (let row = 0; row < rows; row++) {
      const y = (row + 0.5) * COARSE;
      const end = smooth((this.height - COARSE - y) / fade);
      for (let column = 0; column < columns; column++) {
        const x = (column + 0.5) * COARSE;
        let level = 1;
        for (const zone of zones) {
          const outX = Math.max(zone.left - x, 0, x - zone.right);
          const outY = Math.max(zone.top - y, 0, y - zone.bottom);
          const away = smooth(Math.hypot(outX, outY) / zone.feather);
          // The quietest place wins, so that neighbours do not add up to nothing.
          level = Math.min(level, zone.level + (1 - zone.level) * away);
        }
        this.levels[row * columns + column] = 255 * level * end;
      }
    }
  }

  draw(time: number, still: boolean) {
    const { context, colors } = this;
    if (this.width === 0) return;
    const passed = Math.max(0, time - this.time);
    this.time = time;

    context.setTransform(this.scale, 0, 0, this.scale, 0, 0);
    context.clearRect(0, 0, this.width, this.height);
    for (const sheet of this.sheets) {
      this.place(sheet, time);
      this.drawSheet(sheet);
    }
    if (!still) {
      context.strokeStyle = colors.accent;
      context.fillStyle = colors.accent;
      context.lineCap = "round";
      for (const pulse of this.pulses) {
        this.move(pulse, passed);
        this.drawPulse(pulse);
      }
      this.drawLit(passed);
      context.lineCap = "butt";
    }
  }

  private place(sheet: Sheet, time: number) {
    const moved = sheet.depth.speed * time;
    for (let i = 0; i < sheet.count; i++) {
      sheet.x[i] = wrap(sheet.baseX[i] + DRIFT_X * moved, sheet.width) - sheet.margin;
      sheet.y[i] = wrap(sheet.baseY[i] + DRIFT_Y * moved, sheet.height) - sheet.margin;
    }
  }

  private drawSheet(sheet: Sheet) {
    const { context, colors, pieces } = this;
    const { depth, x, y } = sheet;
    context.strokeStyle = colors.line;
    for (const dashed of [false, true]) {
      for (const link of sheet.links) if (link.dashed === dashed) this.cut(sheet, link);
      context.setLineDash(dashed ? DASH : NO_DASH);
      for (let step = 1; step <= STEPS; step++) {
        const piece = pieces[step];
        if (piece.length === 0) continue;
        const level = step / STEPS;
        // Behind the words the lines are thinner too.
        context.lineWidth = depth.width * (0.6 + 0.4 * level);
        context.globalAlpha = depth.link * level;
        context.beginPath();
        for (let i = 0; i < piece.length; i += 4) {
          context.moveTo(piece[i], piece[i + 1]);
          context.lineTo(piece[i + 2], piece[i + 3]);
        }
        context.stroke();
        piece.length = 0;
      }
    }
    context.setLineDash(NO_DASH);

    const { size } = depth;
    context.lineWidth = 1;
    context.fillStyle = colors.ground;
    context.strokeStyle = colors.quiet;
    for (let i = 0; i < sheet.count; i++) {
      const level = this.level(x[i], y[i]);
      if (level === 0) continue;
      context.globalAlpha = 1;
      context.fillRect(x[i] - size / 2, y[i] - size / 2, size, size);
      context.globalAlpha = depth.square * level;
      context.strokeRect(x[i] - size / 2, y[i] - size / 2, size, size);
    }
  }

  /** Sort the pieces of one line by how loud they may be. */
  private cut(sheet: Sheet, link: Link) {
    const { length, dx, dy } = link;
    const fromX = sheet.x[link.from];
    const fromY = sheet.y[link.from];
    if (Math.min(fromY, fromY + dy) > this.height || Math.max(fromY, fromY + dy) < 0) return;
    if (Math.min(fromX, fromX + dx) > this.width || Math.max(fromX, fromX + dx) < 0) return;
    for (let at = 0; at < length; at += PIECE) {
      const a = at / length;
      const b = Math.min(1, (at + PIECE) / length);
      const middle = (a + b) / 2;
      const step = Math.round(this.level(fromX + dx * middle, fromY + dy * middle) * STEPS);
      if (step === 0) continue;
      this.pieces[step].push(fromX + dx * a, fromY + dy * a, fromX + dx * b, fromY + dy * b);
    }
  }

  private drawLit(passed: number) {
    const { context } = this;
    context.lineWidth = 1.25;
    for (const { lit, count, x, y, depth } of this.sheets) {
      const { size } = depth;
      for (let i = 0; i < count; i++) {
        if (lit[i] <= 0) continue;
        const light = lit[i] * this.level(x[i], y[i]);
        context.globalAlpha = 0.3 * light;
        context.fillRect(x[i] - size / 2, y[i] - size / 2, size, size);
        context.globalAlpha = 0.85 * light;
        context.strokeRect(x[i] - size / 2, y[i] - size / 2, size, size);
        lit[i] -= passed / GLOW;
      }
    }
  }

  private level(x: number, y: number) {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return 0;
    const i = Math.floor(y / COARSE) * this.columns + Math.floor(x / COARSE);
    return this.levels[i] / 255;
  }

  /** Can a light on this line be seen from end to end? */
  private open(sheet: Sheet, link: Link, top: number, bottom: number, enough: number) {
    const fromX = sheet.x[link.from];
    const fromY = sheet.y[link.from];
    const y = fromY + link.dy / 2;
    return (
      y > top &&
      y < bottom &&
      this.level(fromX, fromY) > enough &&
      this.level(fromX + link.dx / 2, y) > enough &&
      this.level(fromX + link.dx, fromY + link.dy) > enough
    );
  }

  private send(pulse: Pulse) {
    const [top, bottom] = this.seen();
    for (let tries = 0; tries < TRIES; tries++) {
      const sheet = this.sheets[this.random() < 0.6 ? 2 : 1];
      const link = sheet.links[Math.floor(this.random() * sheet.links.length)];
      if (this.pulses.some((other) => other.link === link)) continue;
      if (!this.open(sheet, link, top, bottom, tries < TRIES * 0.7 ? OPEN : LOUD_ENOUGH)) continue;
      pulse.sheet = sheet;
      pulse.link = link;
      pulse.back = this.random() < 0.5;
      pulse.before = null;
      pulse.gone = 0;
      pulse.hops = 0;
      pulse.arrived = false;
      return;
    }
    pulse.wait = 0.2;
  }

  private move(pulse: Pulse, passed: number) {
    if (!pulse.link || !pulse.sheet) {
      pulse.wait -= passed;
      if (pulse.wait <= 0) this.send(pulse);
      return;
    }
    const { sheet, link } = pulse;
    pulse.gone += PULSE_SPEED * passed;
    if (pulse.gone < link.length) return;
    if (!pulse.arrived) {
      pulse.arrived = true;
      const reached = pulse.back ? link.from : link.to;
      sheet.lit[reached] = 1;
      const next = sheet.touching[reached].filter(
        (other) => other !== link && this.open(sheet, other, 0, this.height, LOUD_ENOUGH),
      );
      if (next.length > 0 && pulse.hops < HOPS - 1 && this.random() < GO_ON) {
        pulse.before = link;
        pulse.beforeBack = pulse.back;
        pulse.gone -= link.length;
        pulse.link = next[Math.floor(this.random() * next.length)];
        pulse.back = pulse.link.to === reached;
        pulse.hops += 1;
        pulse.arrived = false;
        return;
      }
    }
    // The trail runs into the square before the light is gone.
    if (pulse.gone > link.length + TRAIL) {
      pulse.link = null;
      pulse.wait = 0.05 + this.random() * 0.45;
    }
  }

  private drawPulse(pulse: Pulse) {
    const { sheet, link } = pulse;
    if (!sheet || !link) return;
    const { context } = this;
    context.lineWidth = 1.25;
    for (let step = 0; step < TRAIL_STEPS; step++) {
      const near = pulse.gone - (TRAIL * step) / TRAIL_STEPS;
      const far = pulse.gone - (TRAIL * (step + 1)) / TRAIL_STEPS;
      const strength = 0.6 * (1 - step / TRAIL_STEPS) ** 1.6;
      if (near > 0) this.streak(sheet, link, pulse.back, Math.max(0, far), near, strength);
      if (far < 0 && pulse.before) {
        const { length } = pulse.before;
        this.streak(
          sheet,
          pulse.before,
          pulse.beforeBack,
          length + far,
          length + Math.min(0, near),
          strength,
        );
      }
    }
    if (pulse.gone > link.length) return;
    const at = pulse.back ? link.length - pulse.gone : pulse.gone;
    const x = sheet.x[link.from] + (link.dx * at) / link.length;
    const y = sheet.y[link.from] + (link.dy * at) / link.length;
    context.globalAlpha = 0.9 * this.level(x, y);
    context.beginPath();
    context.arc(x, y, 1.7, 0, 2 * Math.PI);
    context.fill();
  }

  /** A piece of a line, measured from the end where the light came in. */
  private streak(
    sheet: Sheet,
    link: Link,
    back: boolean,
    start: number,
    end: number,
    strength: number,
  ) {
    const { length, dx, dy } = link;
    const a = Math.min(length, Math.max(0, start));
    const b = Math.min(length, end);
    if (b <= a) return;
    const from = (back ? length - a : a) / length;
    const to = (back ? length - b : b) / length;
    const x = sheet.x[link.from];
    const y = sheet.y[link.from];
    const middle = (from + to) / 2;
    this.context.globalAlpha = strength * this.level(x + dx * middle, y + dy * middle);
    this.context.beginPath();
    this.context.moveTo(x + dx * from, y + dy * from);
    this.context.lineTo(x + dx * to, y + dy * to);
    this.context.stroke();
  }
}

function smooth(value: number) {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
}
