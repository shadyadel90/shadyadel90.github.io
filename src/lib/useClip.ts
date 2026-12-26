import { useCallback, useEffect, useRef, useState } from "react";
import { useFilms } from "./films";
import { announceSound } from "./sound";

const VOLUME = 0.7;
/** After this long a browser that refuses sound has stopped the film. */
const REFUSED = 150;
/** Look this often whether a film that should move does move. */
const LOOK = 700;
/** Still for this many looks: stuck. A film that is loading gets longer. */
const STUCK = 2;
const STUCK_LOADING = 9;

/**
 * One film in its box. The stage in films.tsx says when it plays and when it is
 * heard. The still picture under it shows whenever the film is not playing, and
 * `waiting` asks for a play button when only a press will start it.
 */
export function useClip({ sound = false }: { sound?: boolean } = {}) {
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const speaking = useRef(false);
  /** Stopped by hand while it was heard: go on from there. */
  const held = useRef(false);
  const watcher = useRef(0);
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

  const play = useCallback(() => {
    const el = video.current;
    if (!el || !el.paused) return;
    el.play()
      .then(() => setRefused(false))
      .catch((error: DOMException) => {
        // Moved on before it began: not a refusal.
        if (error?.name === "AbortError") return;
        if (el.muted) setRefused(true);
        else stage.lock();
      });
  }, [stage]);

  /**
   * iPhones sometimes leave a film standing although it says that it plays, for
   * example right after a pause. So look whether it moves. If not: stop and start
   * it, then load it again, and last show the play button.
   */
  const watch = useCallback(() => {
    window.clearInterval(watcher.current);
    const el = video.current;
    const here = box.current;
    if (!el || !here) return;
    let at = el.currentTime;
    let still = 0;
    let tries = 0;
    watcher.current = window.setInterval(() => {
      if (!stage.isOn(here)) {
        window.clearInterval(watcher.current);
        return;
      }
      if (el.currentTime !== at) {
        at = el.currentTime;
        still = 0;
        tries = 0;
        if (!el.paused) {
          setPlaying(true);
          setPaused(false);
        }
        return;
      }
      still += 1;
      const loading = !el.paused && el.readyState < 3 && el.networkState === 2;
      if (still < (loading ? STUCK_LOADING : STUCK)) return;
      still = 0;
      tries += 1;
      if (tries > 2) {
        window.clearInterval(watcher.current);
        setPlaying(false);
        setRefused(true);
        return;
      }
      el.pause();
      if (tries === 2) el.load();
      // Back at the start is not moving.
      at = el.currentTime;
      play();
    }, LOOK);
  }, [play, stage]);

  const start = useCallback(() => {
    play();
    watch();
  }, [play, watch]);

  useEffect(() => () => window.clearInterval(watcher.current), []);

  useEffect(() => {
    const el = box.current;
    if (!el || !video.current) return;
    return stage.add({
      box: el,
      sound,
      play: start,
      pause: (byHand) => {
        held.current = byHand && speaking.current;
        window.clearInterval(watcher.current);
        video.current?.pause();
      },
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
        if (!held.current && film.currentTime > 0.3) film.currentTime = 0;
        held.current = false;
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
    const el = video.current;
    if (!box.current || !el) return;
    // By what is on the screen, not by what the browser says: a stuck film says it plays.
    if (playing) {
      setPaused(true);
      stage.setPlaying(box.current, false);
      return;
    }
    if (stage.isOn(box.current) && !el.paused) el.pause();
    stage.setPlaying(box.current, true);
    start();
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
    if (playing && wanted) {
      stage.listenTo(box.current);
    } else {
      toggle();
    }
  };

  const events = {
    onPlaying: () => {
      setPlaying(true);
      setRefused(false);
      setPaused(false);
    },
    onPause: () => {
      setPlaying(false);
      // Changing tabs moves the film within the page, and browsers stop it for that.
      if (box.current && stage.isOn(box.current)) window.setTimeout(resume, 0);
    },
  };

  const resume = () => {
    if (box.current && stage.isOn(box.current)) play();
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
