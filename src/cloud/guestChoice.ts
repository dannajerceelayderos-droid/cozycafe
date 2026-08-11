/**
 * Remembers (per device, outside the game save) that the player chose to play
 * as a guest, so the welcome gate only asks once.
 */
const KEY = 'cozy-cafe-guest';

export function hasChosenGuest(): boolean {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

export function chooseGuest(): void {
  try {
    localStorage.setItem(KEY, '1');
  } catch {
    // storage unavailable — the gate will simply ask again next visit
  }
}
