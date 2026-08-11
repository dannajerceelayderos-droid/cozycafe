import { describe, expect, test } from 'vitest';
import {
  DOOR_TILE, GRID, SEATS, TABLES, blockedTiles, depthOf, facingOf, findPath,
  tileCenter, tileKey, walkerAt,
} from './iso';

describe('projection', () => {
  test('tile centers follow 2:1 iso projection', () => {
    expect(tileCenter({ i: 0, j: 0 })).toEqual({ x: 0, y: 13 });
    expect(tileCenter({ i: 3, j: 1 })).toEqual({ x: 52, y: 65 });
    expect(tileCenter({ i: 1, j: 3 })).toEqual({ x: -52, y: 65 });
  });
  test('depth is i+j', () => {
    expect(depthOf({ i: 2, j: 5 })).toBe(7);
  });
  test('facing from tile deltas', () => {
    expect(facingOf({ i: 1, j: 1 }, { i: 2, j: 1 })).toBe('se');
    expect(facingOf({ i: 1, j: 1 }, { i: 0, j: 1 })).toBe('nw');
    expect(facingOf({ i: 1, j: 1 }, { i: 1, j: 2 })).toBe('sw');
    expect(facingOf({ i: 1, j: 1 }, { i: 1, j: 0 })).toBe('ne');
  });
});

describe('room layout', () => {
  test('six seats, each chair adjacent to its table, facing it', () => {
    expect(SEATS).toHaveLength(6);
    for (const s of SEATS) {
      const t = TABLES[s.table];
      const d = Math.abs(s.chair.i - t.i) + Math.abs(s.chair.j - t.j);
      expect(d).toBe(1);
      expect(s.sitFacing).toBe(facingOf(s.chair, t));
    }
  });
  test('hidden chairs do not block', () => {
    const two = blockedTiles(2, []);
    const six = blockedTiles(6, []);
    expect(six.size).toBeGreaterThan(two.size);
    expect(two.has(tileKey(SEATS[5].chair))).toBe(false);
    expect(six.has(tileKey(SEATS[5].chair))).toBe(true);
  });
});

describe('findPath', () => {
  const blocked = blockedTiles(6, []);
  test('reaches every chair from the door in 4-direction unit steps', () => {
    for (const s of SEATS) {
      const path = findPath(DOOR_TILE, s.chair, blocked)!;
      expect(path).not.toBeNull();
      expect(path[0]).toEqual(DOOR_TILE);
      expect(path[path.length - 1]).toEqual(s.chair);
      for (let k = 1; k < path.length; k++) {
        const di = Math.abs(path[k].i - path[k - 1].i);
        const dj = Math.abs(path[k].j - path[k - 1].j);
        expect(di + dj).toBe(1);
        if (k < path.length - 1) expect(blocked.has(tileKey(path[k]))).toBe(false);
      }
    }
  });
  test('returns null when walled off', () => {
    const wall = new Set<string>();
    for (let j = 0; j < GRID; j++) wall.add(tileKey({ i: 3, j }));
    expect(findPath({ i: 0, j: 0 }, { i: 6, j: 6 }, wall)).toBeNull();
  });
});

describe('walkerAt', () => {
  const path = [{ i: 6, j: 0 }, { i: 6, j: 1 }, { i: 5, j: 1 }];
  test('interpolates between tile centers', () => {
    const a = walkerAt(path, 0);
    expect(a).toMatchObject({ ...tileCenter(path[0]), done: false });
    const mid = walkerAt(path, 0.5);
    const c0 = tileCenter(path[0]), c1 = tileCenter(path[1]);
    expect(mid.x).toBeCloseTo((c0.x + c1.x) / 2);
    expect(mid.y).toBeCloseTo((c0.y + c1.y) / 2);
    expect(mid.facing).toBe('sw');
  });
  test('clamps at the end and reports done', () => {
    const end = walkerAt(path, 99);
    expect(end).toMatchObject({ ...tileCenter(path[2]), done: true });
    expect(walkerAt(path, 1.2).facing).toBe('nw');
  });
  test('single-tile path is instantly done', () => {
    expect(walkerAt([path[0]], 0).done).toBe(true);
  });
});
