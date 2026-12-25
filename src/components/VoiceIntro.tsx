import { useEffect, useRef, useState } from "react";
import { voiceIntro } from "../data/portfolio";
import { asset } from "../lib/asset";
import { SOUND_EVENT, announceSound } from "../lib/sound";
import { Pause, Play } from "./icons";

const BARS = [
  5, 9, 14, 8, 17, 22, 12, 7, 15, 24, 18, 10, 6, 13, 20, 26, 16, 9, 12, 21, 25,
  14, 8, 11, 19, 23, 13, 7, 10, 18, 22, 15, 9, 6, 12, 17, 11, 8, 5, 4,
];

/** A narrator introduces Shady (synthetic voice, and the page says so). */
export function VoiceIntro() {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onSound = (event: Event) => {
      if ((event as CustomEvent<unknown>).detail !== audio.current) {
        audio.current?.pause();
      }
    };
    window.addEventListener(SOUND_EVENT, onSound);
    return () => window.removeEventListener(SOUND_EVENT, onSound);
  }, []);

  if (voiceIntro.file === "") return null;

  const toggle = () => {
    const el = audio.current;
    if (!el) return;
    if (playing) {
      el.pause();
      return;
    }
    announceSound(el);
    el.play().catch(() => undefined);
  };

  return (
    <div className="mt-9 max-w-md">
      <audio
        ref={audio}
        src={asset(voiceIntro.file)}
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setProgress(0)}
        onTimeUpdate={(event) => {
          const { currentTime, duration } = event.currentTarget;
          if (duration > 0) setProgress(currentTime / duration);
        }}
      />
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? "Pause the introduction" : "Play the introduction"}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line text-text transition-colors hover:border-muted"
        >
          {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </button>
        <div className="min-w-0">
          <p className="text-sm font-medium">{voiceIntro.label}</p>
          <div className="mt-1 flex h-7 items-center gap-[3px]" aria-hidden="true">
            {BARS.map((height, i) => (
              <span
                key={i}
                style={{ height }}
                className={`w-[2px] rounded-full ${
                  i / BARS.length < progress ? "bg-accent" : "bg-muted/50"
                }`}
              />
            ))}
          </div>
        </div>
        <span className="self-end pb-1 font-mono text-xs text-muted">
          {voiceIntro.length}
        </span>
      </div>
      {voiceIntro.transcript !== "" && (
        <details className="mt-3 text-sm text-muted">
          <summary className="cursor-pointer py-2 hover:text-text">
            Read it instead
          </summary>
          <p className="mt-1 leading-relaxed">{voiceIntro.transcript}</p>
          <p className="mt-2 text-xs">Read by a synthetic narrator.</p>
        </details>
      )}
    </div>
  );
}
