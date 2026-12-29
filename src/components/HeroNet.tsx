import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { Net, type QuietZone } from "../lib/net";
import { useMotion } from "../lib/useMotion";
import { useView } from "../lib/view";
import "./hero-net.css";

/** More pixels than this cost battery and nobody sees them. */
const SHARPEST = 2;
/** From here on the page has its wide layout. The same number is in index.css. */
const WIDE = 900;
const WORDS = ".eyebrow, .roles, .display, .lead, .actions, .voice, .cvs";
const PHONES = ".phone-item, .play-all";

/** A drifting net of small squares behind the first screen. Only decoration. */
export function HeroNet() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const net = useRef<Net | null>(null);
  const { view } = useView();
  const redraw = useMotion(
    canvas,
    useCallback((time: number, still: boolean) => net.current?.draw(time, still), []),
  );

  const measure = useCallback(() => {
    const el = canvas.current;
    const hero = el?.parentElement;
    if (!el || !hero || !net.current) return;
    const box = hero.getBoundingClientRect();
    el.style.top = `${box.top + window.scrollY}px`;
    el.style.height = `${box.height}px`;
    const width = el.clientWidth;
    const height = el.clientHeight;
    const scale = Math.min(SHARPEST, window.devicePixelRatio || 1);
    const pixelsWide = Math.round(width * scale);
    const pixelsHigh = Math.round(height * scale);
    // Setting the size empties the canvas, so only when it is another one.
    if (el.width !== pixelsWide) el.width = pixelsWide;
    if (el.height !== pixelsHigh) el.height = pixelsHigh;

    const wide = window.innerWidth >= WIDE;
    const { left, top } = el.getBoundingClientRect();
    const zone = (rect: DOMRect, level: number, feather: number): QuietZone => ({
      left: rect.left - left,
      top: rect.top - top,
      right: rect.right - left,
      bottom: rect.bottom - top,
      level,
      feather,
    });
    const zones: QuietZone[] = [];
    const range = document.createRange();
    for (const words of hero.querySelectorAll(WORDS)) {
      range.selectNodeContents(words); // the words themselves, not their full-width box
      zones.push(zone(range.getBoundingClientRect(), wide ? 0.3 : 0.27, wide ? 90 : 26));
    }
    for (const part of hero.querySelectorAll(PHONES)) {
      zones.push(zone(part.getBoundingClientRect(), 0, wide ? 60 : 24));
    }

    net.current.resize(width, height, scale);
    net.current.hush(zones, wide ? 200 : 140);
    redraw();
  }, [redraw]);

  useLayoutEffect(() => {
    const el = canvas.current;
    const context = el?.getContext("2d");
    const hero = el?.parentElement;
    if (!el || !context || !hero) return;
    const style = getComputedStyle(document.documentElement);
    const color = (name: string) => style.getPropertyValue(name).trim();
    net.current = new Net(
      context,
      {
        ground: color("--ground"),
        line: color("--line"),
        quiet: color("--quiet"),
        accent: color("--accent"),
      },
      () => {
        const { top } = el.getBoundingClientRect();
        return [-top, window.innerHeight - top];
      },
    );
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(hero);
    // "Read it instead" can open without changing the height of the whole first screen.
    const voice = hero.querySelector(".voice");
    if (voice) observer.observe(voice);
    return () => observer.disconnect();
  }, [measure]);

  // The other tab has other words, sometimes in a box of the same size.
  useEffect(() => measure(), [measure, view]);

  return <canvas ref={canvas} className="hero-net" aria-hidden="true" />;
}
