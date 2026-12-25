import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { useFilms } from "./films";

/**
 * One silent film in its box. The stage in films.tsx says when it is its turn.
 * The still picture under it shows whenever the film is not playing, and
 * `waiting` asks for a play button when only a press will start it.
 */
export function useClip() {
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const { stage, auto } = useFilms();
  const [playing, setPlaying] = useState(false);
  const [refused, setRefused] = useState(false);
  /** Paused by hand: it keeps its frame and does not start again by itself. */
  const [paused, setPaused] = useState(false);
  const held = useRef(false);

  // Safari looks for the attribute, and React only sets the property.
  const attach = useCallback((el: HTMLVideoElement | null) => {
    video.current = el;
    if (!el) return;
    el.defaultMuted = true;
    el.muted = true;
    el.setAttribute("muted", "");
  }, []);

  const hold = (on: boolean) => {
    held.current = on;
    setPaused(on);
  };

  const start = useCallback(() => {
    const el = video.current;
    if (!el || !el.paused) return;
    el.play()
      .then(() => setRefused(false))
      .catch((error: DOMException) => {
        // Moved on before it began: not a refusal.
        if (error?.name !== "AbortError") setRefused(true);
      });
  }, []);

  useEffect(() => {
    const el = box.current;
    if (!el || !video.current) return;
    return stage.add(el, (active) => {
      if (!active) video.current?.pause();
      else if (!held.current) start();
    });
  }, [stage, start]);

  // The button near the top speaks for every film, also one paused by hand.
  useEffect(() => hold(false), [auto]);

  /** Play this one, whatever else was playing. */
  const play = () => {
    hold(false);
    if (box.current) stage.choose(box.current, true);
    start();
  };

  const toggle = () => {
    if (video.current?.paused) {
      play();
    } else {
      hold(true);
      video.current?.pause();
    }
  };

  const boxEvents = {
    onPointerEnter: (event: PointerEvent) => {
      if (event.pointerType === "mouse" && box.current) stage.choose(box.current);
    },
    onFocus: () => {
      if (box.current) stage.choose(box.current);
    },
    onClick: () => {
      if (box.current) stage.choose(box.current);
    },
  };

  const events = {
    onPlaying: () => {
      setPlaying(true);
      setRefused(false);
    },
    onPause: () => setPlaying(false),
  };

  return {
    box,
    boxEvents,
    attach,
    video,
    events,
    playing,
    /** The film covers its still picture. */
    showing: playing || paused,
    waiting: !playing && (!auto || refused || paused),
    play,
    toggle,
  };
}
