import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

vi.mock('../utils/audio', () => ({
  sfx: new Proxy({}, { get: () => () => {} }),
}));
// zustand/persist needs storage in node
const mem = new Map<string, string>();
vi.stubGlobal('localStorage', {
  getItem: (k: string) => mem.get(k) ?? null,
  setItem: (k: string, v: string) => void mem.set(k, v),
  removeItem: (k: string) => void mem.delete(k),
});

import { useGame } from './gameStore';

const g = () => useGame.getState();

function tickUntil(pred: () => boolean, maxSec = 120) {
  let t = 0;
  while (!pred() && t < maxSec) { g().tick(1 / 30); t += 1 / 30; }
  expect(pred()).toBe(true);
}

beforeEach(() => {
  mem.clear();
  vi.useFakeTimers();
  vi.setSystemTime(1_000_000);
  g().newGame();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('savedAt stamping', () => {
  test('newGame stamps savedAt', () => {
    expect(g().savedAt).toBe(1_000_000);
  });

  test('completing an order stamps savedAt', () => {
    tickUntil(() => g().customers.some((c) => c.state === 'seated'));
    vi.setSystemTime(2_000_000);
    const c = g().customers.find((x) => x.state === 'seated')!;
    g().completeOrder(c.uid, 5);
    expect(g().savedAt).toBe(2_000_000);
  });

  test('buying an ingredient stamps savedAt', () => {
    vi.setSystemTime(3_000_000);
    g().buyIngredient('beans', 1);
    expect(g().savedAt).toBe(3_000_000);
  });

  test('game ticks alone never stamp savedAt', () => {
    const before = g().savedAt;
    vi.setSystemTime(4_000_000);
    for (let i = 0; i < 30; i++) g().tick(1 / 30);
    expect(g().savedAt).toBe(before);
  });

  test('resetting the save stamps savedAt so a fresh start syncs up', () => {
    vi.setSystemTime(6_000_000);
    g().resetSave();
    expect(g().savedAt).toBe(6_000_000);
  });

  test('ending the day stamps savedAt', () => {
    vi.setSystemTime(5_000_000);
    g().endDay();
    expect(g().savedAt).toBe(5_000_000);
  });
});
