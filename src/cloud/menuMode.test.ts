import { describe, expect, test } from 'vitest';
import { menuMode } from './menuMode';

describe('menuMode', () => {
  test('signed-in players go straight to the normal menu', () => {
    expect(menuMode({ isLoading: false, isAuthenticated: true, guestChosen: false })).toBe('normal');
  });

  test('signed out with no choice made shows the welcome gate', () => {
    expect(menuMode({ isLoading: false, isAuthenticated: false, guestChosen: false })).toBe('gate');
  });

  test('a remembered guest choice skips the gate', () => {
    expect(menuMode({ isLoading: false, isAuthenticated: false, guestChosen: true })).toBe('normal');
  });

  test('while the session is still loading, show the loading state (no gate flash)', () => {
    expect(menuMode({ isLoading: true, isAuthenticated: false, guestChosen: false })).toBe('loading');
  });

  test('an already-authenticated session wins over loading', () => {
    expect(menuMode({ isLoading: true, isAuthenticated: true, guestChosen: false })).toBe('normal');
  });
});
