/** Only one thing on the page makes sound at a time. */
export const SOUND_EVENT = "site:sound";
/** The spoken introduction started (true) or stopped (false). */
export const VOICE_EVENT = "site:voice";

/** Call just before `source` starts to make sound; every other player goes quiet. */
export function announceSound(source: HTMLMediaElement): void {
  window.dispatchEvent(new CustomEvent(SOUND_EVENT, { detail: source }));
}

/** The films wait silently while the voice speaks. */
export function announceVoice(speaking: boolean): void {
  window.dispatchEvent(new CustomEvent(VOICE_EVENT, { detail: speaking }));
}
