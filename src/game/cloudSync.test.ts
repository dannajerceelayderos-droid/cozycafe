import { describe, expect, test } from 'vitest';
import { mergeSave, resolveSync } from './cloudSync';

describe('resolveSync', () => {
  test('pushes the local café on first sign-in when there is no cloud save', () => {
    expect(resolveSync({ localSavedAt: 500, localHasSave: true, cloud: null })).toBe('push');
  });

  test('does nothing when there is no save anywhere', () => {
    expect(resolveSync({ localSavedAt: 0, localHasSave: false, cloud: null })).toBe('none');
  });

  test('pulls the cloud save onto a fresh device', () => {
    expect(resolveSync({ localSavedAt: 0, localHasSave: false, cloud: { savedAt: 900 } })).toBe(
      'pull',
    );
  });

  test('pulls a fresh-device cloud save even with a matching timestamp', () => {
    expect(resolveSync({ localSavedAt: 0, localHasSave: false, cloud: { savedAt: 0 } })).toBe(
      'pull',
    );
  });

  test('newer cloud save wins over older local progress', () => {
    expect(resolveSync({ localSavedAt: 400, localHasSave: true, cloud: { savedAt: 900 } })).toBe(
      'pull',
    );
  });

  test('newer local progress wins over an older cloud save', () => {
    expect(resolveSync({ localSavedAt: 900, localHasSave: true, cloud: { savedAt: 400 } })).toBe(
      'push',
    );
  });

  test('identical timestamps mean the saves match — no churn', () => {
    expect(resolveSync({ localSavedAt: 900, localHasSave: true, cloud: { savedAt: 900 } })).toBe(
      'none',
    );
  });

  test('a local save that predates timestamps (savedAt 0) defers to the cloud', () => {
    expect(resolveSync({ localSavedAt: 0, localHasSave: true, cloud: { savedAt: 900 } })).toBe(
      'pull',
    );
  });
});

describe('mergeSave', () => {
  const defaults = { coins: 150, day: 1, theme: 'classic', hasSave: false };

  test('overlays cloud data on defaults and marks the save present', () => {
    const merged = mergeSave(defaults, { coins: 999, day: 12 });
    expect(merged).toEqual({ coins: 999, day: 12, theme: 'classic', hasSave: true });
  });

  test('keeps defaults for keys an older game version never wrote', () => {
    expect(mergeSave(defaults, { coins: 20 }).theme).toBe('classic');
  });

  test('falls back to plain defaults when the cloud blob is not an object', () => {
    expect(mergeSave(defaults, 'corrupted')).toEqual({ ...defaults, hasSave: true });
    expect(mergeSave(defaults, null)).toEqual({ ...defaults, hasSave: true });
  });
});
