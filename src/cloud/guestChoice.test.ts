import { beforeEach, describe, expect, test, vi } from 'vitest';

const mem = new Map<string, string>();
vi.stubGlobal('localStorage', {
  getItem: (k: string) => mem.get(k) ?? null,
  setItem: (k: string, v: string) => void mem.set(k, v),
  removeItem: (k: string) => void mem.delete(k),
});

import { chooseGuest, hasChosenGuest } from './guestChoice';

beforeEach(() => mem.clear());

describe('guest choice', () => {
  test('starts unchosen', () => {
    expect(hasChosenGuest()).toBe(false);
  });

  test('remembers once chosen', () => {
    chooseGuest();
    expect(hasChosenGuest()).toBe(true);
  });

  test('lives outside the game save, so resetting the café keeps the choice', () => {
    chooseGuest();
    mem.delete('cozy-cafe-save');
    expect(hasChosenGuest()).toBe(true);
  });
});
