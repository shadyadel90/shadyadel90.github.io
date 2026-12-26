import { useCallback, useEffect, useRef, useState } from "react";
import { useFilms } from "./films";
import { announceSound } from "./sound";

const VOLUME = 0.7;
/** After this long a browser that refuses sound has stopped the film. */
const REFUSED = 150;

/**
 * One film in its box. The stage in films.tsx says when it plays and when it is
 * heard. The still picture under it shows whenever the film is not playing, and
 * `waiting` asks for a play button when only a press will start it.
 */
export function useClip({ sound = false }: { sound?: boolean } = {}) {
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const speaking = useRef(false);
  const { stage, auto } = useFilms();
  const [playing, setPlaying] = useState(false);
  const [refused, setRefused] = useState(false);
  /** Paused by hand: it keeps its frame. */
  const [paused, setPaused] = useState(false);
  const [hearing, setHearing] = useState(false);
  const [asking, setAsking] = useState(false);

  // Safari looks for the attribute, and React only sets the property.
  const attach = useCallback((el: HTMLVideoElement | null) => {
    video.current = el;
    if (!el) return;
    el.defaultMuted = true;
    el.muted = true;
    el.setAttribute("muted", "");
  }, []);

  const start = useCallback(() => {
    const el = video.current;
    if (!el || !el.paused) return;
    setPaused(false);
    el.play()
      .then(() => setRefused(false))
      .catch((error: DOMException) => {
        // Moved on before it began: not a refusal.
        if (error?.name === "AbortError") return;
        if (el.muted) setRefused(true);
        else stage.lock();
      });
  }, [stage]);

  useEffect(() => {
    const el = box.current;
    if (!el || !video.current) return;
    return stage.add({
      box: el,
      sound,
      play: start,
      pause: () => video.current?.pause(),
      hear: (on) => {
        const film = video.current;
        if (!film) return;
        speaking.current = on;
        setHearing(on);
        if (!on) {
          film.muted = true;
          if (stage.isOn(el)) start();
          return;
        }
        announceSound(film);
        if (film.currentTime > 0.3) film.currentTime = 0;
        film.volume = VOLUME;
        film.muted = false;
        start();
        window.setTimeout(() => {
          if (speaking.current && film.paused && stage.isOn(el)) stage.lock();
        }, REFUSED);
      },
      ask: setAsking,
      allow: () => {
        const film = video.current;
        if (!film) return;
        film.muted = false;
        film.muted = !speaking.current;
      },
    });
  }, [stage, start, sound]);

  // The button near the top speaks for every film, also one paused by hand.
  useEffect(() => setPaused(false), [auto]);

  const toggle = () => {
    if (!box.current) return;
    const play = video.current?.paused === true;
    setPaused(!play);
    stage.setPlaying(box.current, play);
    if (play) start();
  };

  /** Sound on for this film, or off for all of them. */
  const toggleSound = () => {
    if (!box.current) return;
    if (stage.isHeard(box.current) && !stage.justUnlocked()) stage.silence();
    else stage.listenTo(box.current);
  };

  /** On a phone the film itself is the button: the first tap brings the sound, the next one pauses. */
  const tap = () => {
    if (!box.current) return;
    const wanted = stage.soundOn && (stage.justUnlocked() || !stage.isHeard(box.current));
    if (video.current?.paused !== true && wanted) {
      stage.listenTo(box.current);
    } else {
      toggle();
    }
  };

  const events = {
    onPlaying: () => {
      setPlaying(true);
      setRefused(false);
    },
    onPause: () => {
      setPlaying(false);
      // Changing tabs moves the film within the page, and browsers stop it for that.
      if (box.current && stage.isOn(box.current)) window.setTimeout(resume, 0);
    },
  };

  const resume = () => {
    if (box.current && stage.isOn(box.current)) start();
  };

  return {
    box,
    attach,
    events,
    playing,
    /** The film covers its still picture. */
    showing: playing || paused,
    waiting: !playing && (!auto || refused || paused),
    hearing,
    asking,
    toggle,
    toggleSound,
    tap,
  };
}
