import { useEffect, useRef, useState } from "react";
import { voiceIntro } from "../data/portfolio";
import { asset } from "../lib/asset";
import { SOUND_EVENT, announceSound } from "../lib/sound";
import { Pause, Play } from "./icons";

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
    <div className="voice">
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
      <div className="voice-row">
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? "Pause the introduction" : "Play the introduction"}
          className="voice-play"
        >
          {playing ? <Pause className="icon-m" /> : <Play className="icon-m" />}
        </button>
        <div>
          <p className="voice-label">
            {voiceIntro.label}
            <span className="quiet"> · {voiceIntro.length}</span>
          </p>
          <div className="voice-track" aria-hidden="true">
            <span style={{ transform: `scaleX(${progress})` }} />
          </div>
        </div>
      </div>
      {voiceIntro.transcript !== "" && (
        <details className="voice-text">
          <summary>Read it instead</summary>
          <p>{voiceIntro.transcript}</p>
          <p className="small">The voice is computer made.</p>
        </details>
      )}
    </div>
  );
}
