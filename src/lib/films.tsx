import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

/**
 * Which film moves?
 * One at a time: the one under the pointer or the keyboard focus, otherwise the
 * one nearest the middle of the screen. Moving on to the next stops the one
 * before, which goes back to its still picture.
 *
 * The films are small and silent, so they start by themselves for everyone, also
 * on a device that asks for less motion. One button near the top stops them all,
 * and that choice is kept on the device. A device that saves data waits for a
 * press. The page's own movement stays off for people who ask for less motion.
 */

/** How much of a film must be on screen before it may play. */
const ENOUGH = 0.25;
/** Films whose middles are this close stand in one row: keep the one that plays. */
const SAME_ROW = 60;
/** The top bar covers this much. */
const TOP = 64;
/** A short wait, so that scrolling past a film does not start it. */
const SETTLE = 140;
const KEY = "films";

class Stage {
  auto: boolean;
  private films = new Map<HTMLElement, (active: boolean) => void>();
  private active: HTMLElement | null = null;
  /** Picked by pointer, focus or a press; holds until the page is scrolled away from it. */
  private chosen: HTMLElement | null = null;
  private timer = 0;
  private frame = 0;

  constructor(auto: boolean) {
    this.auto = auto;
  }

  add(box: HTMLElement, onChange: (active: boolean) => void) {
    this.films.set(box, onChange);
    this.look();
    return () => {
      this.films.delete(box);
      if (this.active === box) this.active = null;
      if (this.chosen === box) this.chosen = null;
    };
  }

  /** `pressed` counts even after "Pause films"; pointing at a film does not. */
  choose(box: HTMLElement, pressed = false) {
    if (!this.auto && !pressed) return;
    this.chosen = box;
    this.show(box, pressed);
  }

  setAuto(auto: boolean) {
    this.auto = auto;
    this.chosen = null;
    this.look();
  }

  listen() {
    const onScroll = () => {
      cancelAnimationFrame(this.frame);
      this.frame = requestAnimationFrame(() => {
        const { chosen } = this;
        // Without "auto" a pressed film plays on while it is in view.
        if (this.auto && chosen && !this.held(chosen)) this.chosen = null;
        this.look();
      });
    };
    // A browser may have refused to start a film: try again on return and on the first press.
    const again = () => {
      if (document.visibilityState === "visible" && this.active) {
        this.films.get(this.active)?.(true);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    document.addEventListener("visibilitychange", again);
    window.addEventListener("pointerdown", again);
    window.addEventListener("keydown", again);
    return () => {
      cancelAnimationFrame(this.frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      document.removeEventListener("visibilitychange", again);
      window.removeEventListener("pointerdown", again);
      window.removeEventListener("keydown", again);
    };
  }

  /** Still under a real pointer, or holding the keyboard focus? A tap leaves neither. */
  private held(box: HTMLElement) {
    return (
      box.querySelector(":focus-visible") !== null ||
      (window.matchMedia("(hover: hover)").matches && box.matches(":hover"))
    );
  }

  private look() {
    this.show(this.pick());
  }

  private pick(): HTMLElement | null {
    const bottom = window.innerHeight;
    const middle = (TOP + bottom) / 2;
    const seen: { box: HTMLElement; away: number }[] = [];
    for (const box of this.films.keys()) {
      const rect = box.getBoundingClientRect();
      const inView = Math.min(rect.bottom, bottom) - Math.max(rect.top, TOP);
      if (rect.height > 0 && inView / rect.height >= ENOUGH) {
        seen.push({ box, away: Math.abs((rect.top + rect.bottom) / 2 - middle) });
      }
    }
    if (this.chosen && seen.some(({ box }) => box === this.chosen)) return this.chosen;
    if (!this.auto) this.chosen = null;
    if (!this.auto || seen.length === 0) return null;
    const nearest = Math.min(...seen.map(({ away }) => away));
    const row = seen.filter(({ away }) => away - nearest <= SAME_ROW);
    return (row.find(({ box }) => box === this.active) ?? row[0]).box;
  }

  private show(next: HTMLElement | null, now = false) {
    if (next === this.active) return;
    window.clearTimeout(this.timer);
    if (this.active) this.films.get(this.active)?.(false);
    this.active = next;
    if (!next) return;
    const start = () => this.films.get(next)?.(true);
    // Inside the press itself, so that a strict browser allows it.
    if (now) start();
    else this.timer = window.setTimeout(start, SETTLE);
  }
}

interface Films {
  stage: Stage;
  /** Films may start by themselves. */
  auto: boolean;
  setAuto: (on: boolean) => void;
}

const FilmsContext = createContext<Films | null>(null);

function firstChoice(): boolean {
  try {
    const kept = window.localStorage.getItem(KEY);
    if (kept !== null) return kept === "on";
  } catch {
    /* no storage: go by the device */
  }
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  return connection?.saveData !== true;
}

export function FilmsProvider({ children }: { children: ReactNode }) {
  const [stage] = useState(() => new Stage(firstChoice()));
  const [auto, setState] = useState(stage.auto);

  useEffect(() => stage.listen(), [stage]);

  const setAuto = (on: boolean) => {
    setState(on);
    stage.setAuto(on);
    try {
      window.localStorage.setItem(KEY, on ? "on" : "off");
    } catch {
      /* private window: the choice lasts until the page is closed */
    }
  };

  return (
    <FilmsContext.Provider value={{ stage, auto, setAuto }}>{children}</FilmsContext.Provider>
  );
}

export function useFilms(): Films {
  const films = useContext(FilmsContext);
  if (!films) throw new Error("useFilms must be used within FilmsProvider");
  return films;
}
