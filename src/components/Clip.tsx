import { useEffect, useState } from "react";
import { asset } from "../lib/asset";
import { useClip } from "../lib/useClip";
import { SOUND_EVENT, announceSound } from "../lib/sound";
import { Pause, Play, SoundOff, SoundOn } from "./icons";

interface ClipProps {
  /** Path under public/ without the ending: "clips/keepside" needs .mp4 and -small.mp4. */
  clip: string;
  /** Still picture under public/, a clear frame of the clip. */
  image: string;
  imageAlt: string;
  name: string;
  /** Small note on the picture, e.g. "Design preview". Leave "" to hide. */
  note?: string;
  /** Another cut and still for wide screens. */
  wideClip?: string;
  wideImage?: string;
}

/** From here on the page has its wide layout. The same number is in index.css. */
const WIDE = "(min-width: 900px)";

/**
 * A still picture that comes alive when it is its turn, silent until asked.
 * The picture is always there, so a clip that cannot play is never an empty box.
 */
export function Clip({
  clip,
  image,
  imageAlt,
  name,
  note = "",
  wideClip = "",
  wideImage = "",
}: ClipProps) {
  const { box, boxEvents, attach, video, events, playing, showing, waiting, play, toggle } =
    useClip();
  const [sound, setSound] = useState(false);

  // One sound at a time on the page.
  useEffect(() => {
    const onSound = (event: Event) => {
      const el = video.current;
      if (!el || (event as CustomEvent<unknown>).detail === el) return;
      el.muted = true;
      setSound(false);
    };
    window.addEventListener(SOUND_EVENT, onSound);
    return () => window.removeEventListener(SOUND_EVENT, onSound);
  }, [video]);

  const toggleSound = () => {
    const el = video.current;
    if (!el) return;
    const next = !sound;
    if (next) announceSound(el);
    el.volume = 0.6;
    el.muted = !next;
    setSound(next);
    if (next && el.paused) play();
  };

  return (
    <div ref={box} className={wideClip === "" ? "clip" : "clip clip-scene"} {...boxEvents}>
      <picture>
        {wideImage !== "" && <source srcSet={asset(wideImage)} media={WIDE} />}
        <img src={asset(image)} alt={imageAlt} className="clip-media" />
      </picture>
      {clip !== "" && (
        <>
          <video
            ref={attach}
            muted
            loop
            playsInline
            preload="none"
            aria-hidden="true"
            className={`clip-media clip-video ${showing ? "is-on" : ""}`}
            {...events}
            onPause={() => {
              events.onPause();
              if (video.current) video.current.muted = true;
              setSound(false);
            }}
          >
            <source
              src={asset(`${clip}-small.mp4`)}
              type="video/mp4"
              media="(max-width: 640px)"
            />
            {wideClip !== "" && <source src={asset(wideClip)} type="video/mp4" media={WIDE} />}
            <source src={asset(`${clip}.mp4`)} type="video/mp4" />
          </video>
          {waiting && (
            <button
              type="button"
              onClick={toggle}
              aria-label={`Play the film: ${name}`}
              className="clip-start"
            >
              <Play className="icon-l" />
            </button>
          )}
          {/* On a phone the whole film is this button; on a computer it is a small one. */}
          {playing && (
            <button
              type="button"
              onClick={toggle}
              aria-label={`Pause the film: ${name}`}
              className="clip-pause"
            >
              <Pause className="icon-m" />
            </button>
          )}
          <div className="clip-controls">
            <button
              type="button"
              onClick={toggleSound}
              aria-pressed={sound}
              aria-label={`${sound ? "Turn music off" : "Turn music on"}: ${name}`}
              className="clip-button"
            >
              {sound ? <SoundOn className="icon-m" /> : <SoundOff className="icon-m" />}
            </button>
          </div>
        </>
      )}
      {note !== "" && <span className="clip-note">{note}</span>}
    </div>
  );
}
