import { useEffect, useRef, useState } from "react";
import { asset } from "../lib/asset";
import { SOUND_EVENT, announceSound } from "../lib/sound";
import { SoundOff, SoundOn } from "./icons";

interface ClipProps {
  /** Path under public/ without the ending: "clips/keepside" needs .mp4 and -small.mp4. */
  clip: string;
  /** Still picture under public/, the first frame of the clip. */
  image: string;
  imageAlt: string;
  name: string;
  /** Small note on the picture, e.g. "Design preview". Leave "" to hide. */
  note?: string;
}

/**
 * A still picture that comes alive while it is on screen.
 * Starts muted, loads nothing before it is seen, and stays a still picture
 * for people who ask for less motion or for less data.
 */
export function Clip({ clip, image, imageAlt, name, note = "" }: ClipProps) {
  const video = useRef<HTMLVideoElement>(null);
  const [allowed, setAllowed] = useState(false);
  const [sound, setSound] = useState(false);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const saveData =
      (navigator as Navigator & { connection?: { saveData?: boolean } })
        .connection?.saveData === true;
    const update = () => setAllowed(clip !== "" && !motion.matches && !saveData);
    update();
    motion.addEventListener("change", update);
    return () => motion.removeEventListener("change", update);
  }, [clip]);

  useEffect(() => {
    const el = video.current;
    if (!allowed || !el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.play().catch(() => undefined);
        } else {
          el.pause();
          el.muted = true;
          setSound(false);
        }
      },
      { threshold: 0.5 },
    );
    observer.observe(el);

    // One sound at a time on the page.
    const onSound = (event: Event) => {
      if ((event as CustomEvent<unknown>).detail === el) return;
      el.muted = true;
      setSound(false);
    };
    window.addEventListener(SOUND_EVENT, onSound);
    return () => {
      observer.disconnect();
      window.removeEventListener(SOUND_EVENT, onSound);
    };
  }, [allowed]);

  const toggleSound = () => {
    const el = video.current;
    if (!el) return;
    const next = !sound;
    if (next) announceSound(el);
    el.volume = 0.6;
    el.muted = !next;
    if (next) el.play().catch(() => undefined);
    setSound(next);
  };

  return (
    <div className="relative aspect-[8/5] w-full overflow-hidden border-b border-line">
      {allowed ? (
        <video
          ref={video}
          muted
          loop
          playsInline
          preload="none"
          poster={asset(image)}
          aria-label={imageAlt}
          className="h-full w-full object-cover"
        >
          <source
            src={asset(`${clip}-small.mp4`)}
            type="video/mp4"
            media="(max-width: 640px)"
          />
          <source src={asset(`${clip}.mp4`)} type="video/mp4" />
        </video>
      ) : (
        <img
          src={asset(image)}
          alt={imageAlt}
          width={1120}
          height={700}
          loading="lazy"
          className="h-full w-full object-cover"
        />
      )}
      {note !== "" && (
        <span className="absolute bottom-3 left-3 rounded-md bg-bg/70 px-2.5 py-1 text-xs text-text">
          {note}
        </span>
      )}
      {allowed && (
        <button
          type="button"
          onClick={toggleSound}
          aria-pressed={sound}
          aria-label={`${sound ? "Turn music off" : "Turn music on"}: ${name}`}
          className="absolute right-2 bottom-2 grid h-11 w-11 place-items-center rounded-full text-text"
        >
          <span className="grid h-9 w-9 place-items-center rounded-full bg-bg/70 transition-colors hover:bg-bg">
            {sound ? (
              <SoundOn className="h-4 w-4" />
            ) : (
              <SoundOff className="h-4 w-4" />
            )}
          </span>
        </button>
      )}
    </div>
  );
}
