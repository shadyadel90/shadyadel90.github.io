import { useEffect, useRef, useState } from "react";
import { voiceIntro } from "../data/portfolio";
import { useVoice } from "../lib/voice";
import { Close, Pause, Play } from "./icons";

function PlayButton() {
  const { playing, toggle } = useVoice();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={playing ? "Pause the introduction" : "Play the introduction"}
      className="voice-play"
    >
      {playing ? <Pause className="icon-m" /> : <Play className="icon-m" />}
    </button>
  );
}

function Track() {
  const { progress } = useVoice();
  return (
    <div className="voice-track" aria-hidden="true">
      <span style={{ transform: `scaleX(${progress})` }} />
    </div>
  );
}

/** Shady tells their story in their own voice, made with AI from a recording of them, and the page says so. */
export function VoiceIntro() {
  const row = useRef<HTMLDivElement>(null);
  const { open, close } = useVoice();
  const [away, setAway] = useState(false);

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setAway(!entry.isIntersecting), {
      rootMargin: "-64px 0px 0px 0px", // the top bar covers this much
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  if (voiceIntro.file === "") return null;

  return (
    <div className="voice">
      <div className="voice-row" ref={row}>
        <PlayButton />
        <div>
          <p className="voice-label">
            {voiceIntro.label}
            <span className="quiet"> · {voiceIntro.length}</span>
          </p>
          <Track />
        </div>
      </div>
      {voiceIntro.transcript !== "" && (
        <details className="voice-text">
          <summary>Read it instead</summary>
          <p>{voiceIntro.transcript}</p>
          <p className="small">This is my own voice, made with AI.</p>
        </details>
      )}
      {open && away && (
        <div className="voice-dock" role="region" aria-label="My story">
          <PlayButton />
          <div>
            <p className="voice-label">{voiceIntro.label}</p>
            <Track />
          </div>
          <button type="button" onClick={close} aria-label="Stop my story" className="voice-close">
            <Close className="icon-m" />
          </button>
        </div>
      )}
    </div>
  );
}
