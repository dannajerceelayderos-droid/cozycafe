import { beforeEach, describe, expect, test, vi } from 'vitest';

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
import { DOOR_TILE, SEATS, WALK_SPEED } from '../game/iso';

const g = () => useGame.getState();

function tickUntil(pred: () => boolean, maxSec = 120) {
  let t = 0;
  while (!pred() && t < maxSec) { g().tick(1 / 30); t += 1 / 30; }
  expect(pred()).toBe(true);
}

beforeEach(() => {
  mem.clear();
  g().newGame(); // opens day 1
});

describe('walker lifecycle', () => {
  test('spawned guest starts at the door with a path to a free chair', () => {
    tickUntil(() => g().customers.length > 0);
    const c = g().customers[0];
    expect(c.state).toBe('entering');
    expect(c.path[0]).toEqual(DOOR_TILE);
    expect(c.path[c.path.length - 1]).toEqual(SEATS[c.seat].chair);
    expect(c.prog).toBe(0);
  });

  test('guest walks then sits; patience only drains while seated', () => {
    tickUntil(() => g().customers.length > 0);
    const uid = g().customers[0].uid;
    const patience0 = g().customers[0].patience;
    g().tick(0.1);
    expect(g().customers[0].patience).toBe(patience0);
    tickUntil(() => g().customers.find((c) => c.uid === uid)?.state === 'seated');
    const before = g().customers.find((c) => c.uid === uid)!.patience;
    g().tick(0.5);
    expect(g().customers.find((c) => c.uid === uid)!.patience).toBeLessThan(before);
  });

  test('served guest lingers, walks out, and is removed', () => {
    tickUntil(() => g().customers.some((c) => c.state === 'seated'));
    const c = g().customers.find((x) => x.state === 'seated')!;
    g().completeOrder(c.uid, 5);
    const after = g().customers.find((x) => x.uid === c.uid)!;
    expect(after.state).toBe('served');
    expect(after.lingerT).toBeGreaterThan(0);
    tickUntil(() => {
      const w = g().customers.find((x) => x.uid === c.uid);
      return !w || w.state === 'leaving';
    });
    const leaving = g().customers.find((x) => x.uid === c.uid);
    if (leaving) {
      expect(leaving.path[leaving.path.length - 1]).toEqual(DOOR_TILE);
      tickUntil(() => !g().customers.some((x) => x.uid === c.uid),
        leaving.path.length / WALK_SPEED + 2);
    }
  });

  test('impatient guest gets up and walks to the door instead of vanishing', () => {
    tickUntil(() => g().customers.some((c) => c.state === 'seated'));
    const c = g().customers.find((x) => x.state === 'seated')!;
    useGame.setState({
      customers: g().customers.map((x) => x.uid === c.uid ? { ...x, patience: 0.01 } : x),
    });
    g().tick(0.1);
    const w = g().customers.find((x) => x.uid === c.uid)!;
    expect(w.state).toBe('leaving');
    expect(w.path[0]).toEqual(SEATS[c.seat].chair);
    expect(w.path[w.path.length - 1]).toEqual(DOOR_TILE);
  });

  test('selectCustomer only works on seated guests', () => {
    tickUntil(() => g().customers.length > 0);
    const c = g().customers[0];
    expect(c.state).toBe('entering');
    g().selectCustomer(c.uid);
    expect(g().activeUid).toBeNull();
  });

  test('day ends only after the room is empty', () => {
    useGame.setState({ dayTime: g().dayLength + 0.1 });
    tickUntil(() => g().customers.length === 0 && !g().dayActive, 40);
    expect(g().panel).toBe('summary');
  });
});
