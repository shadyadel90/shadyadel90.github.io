import { useEffect, useRef, useState } from "react";
import { asset } from "../lib/asset";
import { useMotionAllowed } from "../lib/motion";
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
  const allowed = useMotionAllowed() && clip !== "";
  const [sound, setSound] = useState(false);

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
    <div className="clip">
      {allowed ? (
        <video
          ref={video}
          muted
          loop
          playsInline
          preload="none"
          poster={asset(image)}
          aria-label={imageAlt}
          className="clip-media"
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
          height={630}
          loading="lazy"
          className="clip-media"
        />
      )}
      {note !== "" && (
        <span className="clip-note">
          {note}
        </span>
      )}
      {allowed && (
        <button
          type="button"
          onClick={toggleSound}
          aria-pressed={sound}
          aria-label={`${sound ? "Turn music off" : "Turn music on"}: ${name}`}
          className="clip-sound"
        >
          {sound ? <SoundOn className="icon-m" /> : <SoundOff className="icon-m" />}
        </button>
      )}
    </div>
  );
}
