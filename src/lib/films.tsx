import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { VOICE_EVENT } from "./sound";

/**
 * Which films move, and which one is heard?
 * Every film on the screen plays by itself and keeps playing; no pointer needed.
 * The sound belongs to one of them: the one nearest the middle of the screen, or
 * the one whose sound was asked for. It starts from the beginning, so that the
 * words and the picture belong together.
 *
 * Browsers allow no sound before the first tap, click or key. Until then the
 * films play silently and one of them says "Tap for sound".
 *
 * Two choices are kept on the device: "Pause films" and the sound. A device that
 * saves data waits for a press. The page's own movement stays off for people who
 * ask for less motion.
 */

/** How much of a film must be on screen before it plays. */
const ENOUGH = 0.25;
/** Films whose middles are this close stand in one row: keep the one that is heard. */
const SAME_ROW = 60;
/** The top bar covers this much. */
const TOP = 64;
/** Short waits, so that scrolling past a film neither starts it nor makes it speak. */
const SETTLE = 140;
const SETTLE_SOUND = 350;
/** Scrolled this far, a film picked by hand gives the sound back to the page. */
const MOVED_ON = 160;
/** A phone can show only so many films at once, so there the nearest two play. */
const SMALL = 900;
const AT_ONCE = 2;
/** A tap reaches the page twice, as a touch and as a click: this long is one tap. */
const ONE_TAP = 500;
const KEY = "films";
const SOUND_KEY = "film-sound";

export interface Film {
  box: HTMLElement;
  /** It has a track to hear. */
  sound: boolean;
  play: () => void;
  /** `byHand`: it was stopped by a press, and goes on from here later. */
  pause: (byHand: boolean) => void;
  /** Speak, from the beginning unless it was stopped by hand, or go silent. */
  hear: (on: boolean) => void;
  /** Show that a tap brings the sound. */
  ask: (on: boolean) => void;
  /** Inside a tap: tell a strict browser that this film may make sound later. */
  allow: () => void;
}

interface Entry {
  film: Film;
  on: boolean;
  /** What was asked of it by hand, until it leaves the screen. */
  wish: "play" | "pause" | null;
  timer: number;
}

class Stage {
  auto: boolean;
  soundOn: boolean;
  private entries = new Map<HTMLElement, Entry>();
  /** The browser lets the page make sound. */
  private unlocked = false;
  private unlockedAt = -Infinity;
  private speaking = false;
  private heard: Entry | null = null;
  private asking: Entry | null = null;
  private chosen: Entry | null = null;
  private chosenAt = 0;
  private soundTimer = 0;
  private frame = 0;

  constructor(auto: boolean, soundOn: boolean) {
    this.auto = auto;
    this.soundOn = soundOn;
  }

  add(film: Film) {
    const entry: Entry = { film, on: false, wish: null, timer: 0 };
    this.entries.set(film.box, entry);
    this.update();
    return () => {
      window.clearTimeout(entry.timer);
      this.entries.delete(film.box);
      if (this.heard === entry) this.heard = null;
      if (this.asking === entry) this.asking = null;
      if (this.chosen === entry) this.chosen = null;
    };
  }

  /** Should this film be moving now? */
  isOn(box: HTMLElement) {
    return this.entries.get(box)?.on === true;
  }

  /** Did the tap that is being handled bring the sound? */
  justUnlocked() {
    return performance.now() - this.unlockedAt < ONE_TAP;
  }

  /** Play or pause one film by hand. */
  setPlaying(box: HTMLElement, playing: boolean) {
    const entry = this.entries.get(box);
    if (!entry) return;
    entry.wish = playing ? "play" : "pause";
    if (playing) this.choose(entry);
    this.update(true);
  }

  isHeard(box: HTMLElement) {
    return this.heard !== null && this.heard.film.box === box;
  }

  /** Hear this one, whatever else was heard. */
  listenTo(box: HTMLElement) {
    const entry = this.entries.get(box);
    if (!entry) return;
    this.unlock();
    this.speaking = false;
    this.keepSound(true);
    if (!entry.on) entry.wish = "play";
    this.choose(entry);
    this.update(true);
  }

  silence() {
    this.keepSound(false);
    this.update(true);
  }

  setAuto(auto: boolean) {
    this.auto = auto;
    this.chosen = null;
    for (const entry of this.entries.values()) entry.wish = null;
    this.update(true);
  }

  /** The browser refused the sound after all: play on silently and wait for the next tap. */
  lock() {
    if (!this.unlocked) return;
    this.unlocked = false;
    this.update(true);
  }

  listen() {
    const later = () => {
      cancelAnimationFrame(this.frame);
      this.frame = requestAnimationFrame(() => this.update());
    };
    const now = () => this.update();
    const onVoice = (event: Event) => {
      this.speaking = (event as CustomEvent<boolean>).detail;
      this.update();
    };
    // The end of a swipe is not a tap.
    let swiped = false;
    const onTouchStart = () => (swiped = false);
    const onTouchMove = () => (swiped = true);
    const onTap = (event: Event) => {
      if (event.type === "touchend" && swiped) return;
      if (navigator.userActivation?.isActive === false) return;
      this.unlock();
      this.update(true);
      // A film that the browser held back, for example on low battery, may start now.
      for (const entry of this.entries.values()) if (entry.on) entry.film.play();
    };
    window.addEventListener("scroll", later, { passive: true });
    window.addEventListener("resize", later);
    document.addEventListener("visibilitychange", now);
    window.addEventListener(VOICE_EVENT, onVoice);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onTap);
    window.addEventListener("click", onTap);
    window.addEventListener("keydown", onTap);
    return () => {
      cancelAnimationFrame(this.frame);
      window.removeEventListener("scroll", later);
      window.removeEventListener("resize", later);
      document.removeEventListener("visibilitychange", now);
      window.removeEventListener(VOICE_EVENT, onVoice);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTap);
      window.removeEventListener("click", onTap);
      window.removeEventListener("keydown", onTap);
    };
  }

  private unlock() {
    if (this.unlocked) return;
    this.unlocked = true;
    this.unlockedAt = performance.now();
    for (const { film } of this.entries.values()) if (film.sound) film.allow();
  }

  private choose(entry: Entry) {
    this.chosen = entry;
    this.chosenAt = window.scrollY;
  }

  private keepSound(on: boolean) {
    this.soundOn = on;
    keep(SOUND_KEY, on);
  }

  /** Look at the screen and set every film right. `now` skips the short waits. */
  private update(now = false) {
    const bottom = window.innerHeight;
    const middle = (TOP + bottom) / 2;
    const near: { entry: Entry; away: number }[] = [];
    const wanted: { entry: Entry; away: number }[] = [];

    for (const entry of this.entries.values()) {
      const rect = entry.film.box.getBoundingClientRect();
      const inView = Math.min(rect.bottom, bottom) - Math.max(rect.top, TOP);
      const seen = rect.height > 0 && inView / rect.height >= ENOUGH;
      if (!seen) entry.wish = null;
      if (!seen) continue;
      const here = { entry, away: Math.abs((rect.top + rect.bottom) / 2 - middle) };
      if (entry.film.sound) near.push(here);
      if (
        !document.hidden &&
        entry.wish !== "pause" &&
        (this.auto || entry.wish === "play")
      ) {
        wanted.push(here);
      }
    }

    if (window.innerWidth < SMALL) {
      const first = ({ entry }: { entry: Entry }) => (entry.wish === "play" ? 0 : 1);
      wanted.sort((a, b) => first(a) - first(b) || a.away - b.away).splice(AT_ONCE);
    }
    const starting: Entry[] = [];
    for (const entry of this.entries.values()) {
      const on = wanted.some((item) => item.entry === entry);
      if (on === entry.on) continue;
      entry.on = on;
      window.clearTimeout(entry.timer);
      if (on) starting.push(entry);
      else entry.film.pause(now);
    }

    const nearest = this.soundOn && !this.speaking ? this.pick(near) : null;
    // A film stopped by hand stays quiet, and its neighbour does not speak up instead.
    const picked = nearest?.on ? nearest : null;
    // The one that is heard starts first, with its sound already set.
    this.setHeard(this.unlocked ? picked : null, now);
    for (const entry of starting) {
      if (now) entry.film.play();
      else entry.timer = window.setTimeout(entry.film.play, SETTLE);
    }
    const asking = this.unlocked ? null : picked;
    if (asking !== this.asking) {
      this.asking?.film.ask(false);
      this.asking = asking;
      asking?.film.ask(true);
    }
  }

  private pick(near: { entry: Entry; away: number }[]): Entry | null {
    if (near.length === 0) return null;
    const least = Math.min(...near.map(({ away }) => away));
    const row = near.filter(({ away }) => away - least <= SAME_ROW).map(({ entry }) => entry);
    const { chosen } = this;
    if (chosen) {
      const moved = Math.abs(window.scrollY - this.chosenAt) > MOVED_ON;
      if (near.some(({ entry }) => entry === chosen) && (!moved || row.includes(chosen))) {
        return chosen;
      }
      if (moved) this.chosen = null;
    }
    return row.find((entry) => entry === this.heard) ?? row[0];
  }

  private setHeard(next: Entry | null, now: boolean) {
    if (next === this.heard) return;
    window.clearTimeout(this.soundTimer);
    this.heard?.film.hear(false);
    this.heard = next;
    if (!next) return;
    const start = () => next.film.hear(true);
    // Inside the tap itself, so that a strict browser allows it.
    if (now) start();
    else this.soundTimer = window.setTimeout(start, SETTLE_SOUND);
  }
}

interface Films {
  stage: Stage;
  /** Films may start by themselves. */
  auto: boolean;
  setAuto: (on: boolean) => void;
}

const FilmsContext = createContext<Films | null>(null);

function kept(key: string): boolean | null {
  try {
    const value = window.localStorage.getItem(key);
    return value === null ? null : value === "on";
  } catch {
    return null; // no storage: go by the device
  }
}

function keep(key: string, on: boolean) {
  try {
    window.localStorage.setItem(key, on ? "on" : "off");
  } catch {
    /* private window: the choice lasts until the page is closed */
  }
}

function mayStart(): boolean {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  return kept(KEY) ?? connection?.saveData !== true;
}

export function FilmsProvider({ children }: { children: ReactNode }) {
  const [stage] = useState(() => new Stage(mayStart(), kept(SOUND_KEY) ?? true));
  const [auto, setState] = useState(stage.auto);

  useEffect(() => stage.listen(), [stage]);

  const setAuto = (on: boolean) => {
    setState(on);
    stage.setAuto(on);
    keep(KEY, on);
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
