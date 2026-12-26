import { asset } from "../lib/asset";
import { useClip } from "../lib/useClip";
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
 * A still picture that comes alive on screen, with sound when it is its turn.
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
  const film = useClip({ sound: true });
  const { playing, showing, waiting, hearing, asking } = film;

  return (
    <div
      ref={film.box}
      className={`clip ${wideClip === "" ? "" : "clip-scene"} ${asking && playing ? "is-asking" : ""}`}
    >
      <picture>
        {wideImage !== "" && <source srcSet={asset(wideImage)} media={WIDE} />}
        <img src={asset(image)} alt={imageAlt} className="clip-media" />
      </picture>
      {clip !== "" && (
        <>
          <video
            ref={film.attach}
            muted
            loop
            playsInline
            preload="none"
            aria-hidden="true"
            className={`clip-media clip-video ${showing ? "is-on" : ""} ${hearing ? "is-heard" : ""}`}
            {...film.events}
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
              onClick={film.toggle}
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
              onClick={() => (window.matchMedia(WIDE).matches ? film.toggle() : film.tap())}
              aria-label={`Pause the film: ${name}`}
              className="clip-pause"
            >
              <Pause className="icon-m" />
            </button>
          )}
          <button
            type="button"
            onClick={film.toggleSound}
            aria-pressed={hearing}
            aria-label={`${hearing ? "Turn sound off" : "Turn sound on"}: ${name}`}
            className="clip-button"
          >
            {hearing ? <SoundOn className="icon-m" /> : <SoundOff className="icon-m" />}
            {asking && playing && <span>Tap for sound</span>}
          </button>
        </>
      )}
      {note !== "" && <span className="clip-note">{note}</span>}
    </div>
  );
}
