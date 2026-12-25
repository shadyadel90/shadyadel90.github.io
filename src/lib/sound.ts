/** Only one thing on the page makes sound at a time. */
export const SOUND_EVENT = "site:sound";

/** Call just before `source` starts to make sound; every other player goes quiet. */
export function announceSound(source: HTMLMediaElement): void {
  window.dispatchEvent(new CustomEvent(SOUND_EVENT, { detail: source }));
}
