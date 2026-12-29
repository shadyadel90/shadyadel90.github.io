import { useCallback, useEffect, useRef, type RefObject } from "react";
import { useFilms } from "./films";

/** A longer gap than this is a stop, not a slow frame: the picture goes on from where it stood. */
const LONGEST = 0.05;

/**
 * Draws one moving picture, and only while someone can see it move.
 * It rests off screen, in a hidden tab and after "Pause films", and keeps its frame.
 * With reduced motion, or before it ever moved, it is one finished still picture.
 *
 * `draw(time, still)` gets the seconds it has moved for. Call the returned function
 * when the size changes. The state is on the element as `data-motion`.
 */
export function useMotion(
  box: RefObject<HTMLElement | null>,
  draw: (time: number, still: boolean) => void,
): () => void {
  const { auto } = useFilms();
  const time = useRef(0);
  const still = useRef(true);
  const latest = useRef(draw);
  latest.current = draw;

  const redraw = useCallback(() => latest.current(time.current, still.current), []);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const less = window.matchMedia("(prefers-reduced-motion: reduce)");
    let seen = false;
    let frame = 0;
    let last = 0;

    const step = (now: number) => {
      time.current += Math.min(LONGEST, Math.max(0, (now - last) / 1000));
      last = now;
      latest.current(time.current, false);
      frame = requestAnimationFrame(step);
    };
    const update = () => {
      const run = auto && seen && !document.hidden && !less.matches;
      if (less.matches) still.current = true;
      else if (run) still.current = false;
      el.dataset.motion = run ? "on" : less.matches ? "still" : "off";
      if (run && frame === 0) {
        last = performance.now();
        frame = requestAnimationFrame(step);
      } else if (!run) {
        cancelAnimationFrame(frame);
        frame = 0;
        redraw();
      }
    };

    const observer = new IntersectionObserver((entries) => {
      seen = entries[entries.length - 1].isIntersecting;
      update();
    });
    observer.observe(el);
    document.addEventListener("visibilitychange", update);
    less.addEventListener("change", update);
    update();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
      less.removeEventListener("change", update);
    };
  }, [auto, box, redraw]);

  return redraw;
}
