import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { voiceIntro } from "../data/portfolio";
import { asset } from "./asset";
import { SOUND_EVENT, announceSound, announceVoice } from "./sound";

/** The spoken introduction lives above the page, so moving around never stops it. */
interface Voice {
  playing: boolean;
  /** 0 to 1. */
  progress: number;
  /** Begun and not finished or closed. */
  open: boolean;
  toggle: () => void;
  close: () => void;
}

const VoiceContext = createContext<Voice | null>(null);

export function VoiceProvider({ children }: { children: ReactNode }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [open, setOpen] = useState(false);
  const [progress, setProgress] = useState(0);

  // Asking a film for its sound pauses the voice. While it speaks, films stay silent.
  useEffect(() => {
    const onSound = (event: Event) => {
      if ((event as CustomEvent<unknown>).detail !== audio.current) audio.current?.pause();
    };
    window.addEventListener(SOUND_EVENT, onSound);
    return () => window.removeEventListener(SOUND_EVENT, onSound);
  }, []);

  const toggle = () => {
    const el = audio.current;
    if (!el) return;
    if (!el.paused) {
      el.pause();
      return;
    }
    announceSound(el);
    el.play().catch(() => undefined);
  };

  const close = () => {
    const el = audio.current;
    if (!el) return;
    el.pause();
    el.currentTime = 0;
    setProgress(0);
    setOpen(false);
  };

  return (
    <VoiceContext.Provider value={{ playing, progress, open, toggle, close }}>
      {children}
      {voiceIntro.file !== "" && (
        <audio
          ref={audio}
          src={asset(voiceIntro.file)}
          preload="none"
          onPlay={() => {
            setPlaying(true);
            setOpen(true);
            announceVoice(true);
          }}
          onPause={() => {
            setPlaying(false);
            announceVoice(false);
          }}
          onEnded={() => {
            setPlaying(false);
            setOpen(false);
            setProgress(0);
            announceVoice(false);
          }}
          onTimeUpdate={(event) => {
            const { currentTime, duration } = event.currentTarget;
            if (duration > 0) setProgress(currentTime / duration);
          }}
        />
      )}
    </VoiceContext.Provider>
  );
}

export function useVoice(): Voice {
  const voice = useContext(VoiceContext);
  if (!voice) throw new Error("useVoice must be used within VoiceProvider");
  return voice;
}
