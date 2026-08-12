// ============================================================
// Isometric grid: room layout, projection, pathfinding
// ============================================================

export interface Tile { i: number; j: number }
export type Facing = 'se' | 'sw' | 'ne' | 'nw';

export const GRID = 8;
export const TILE_HALF_W = 26;
export const TILE_HALF_H = 13;
export const WALK_SPEED = 4; // tiles/sec ≈ 0.25s per tile
export const VIEW = { x: -230, y: -120, w: 460, h: 360 };

export const DOOR_TILE: Tile = { i: 6, j: 0 };
export const COUNTER_TILES: Tile[] = [1, 2, 3, 4].map((j) => ({ i: 1, j }));
export const TABLES: Tile[] = [{ i: 4, j: 2 }, { i: 2, j: 5 }, { i: 5, j: 5 }];
// unlock order alternates tables so the room fills evenly
export const SEATS: { chair: Tile; table: number; sitFacing: Facing }[] = [
  { chair: { i: 3, j: 2 }, table: 0, sitFacing: 'se' },
  { chair: { i: 2, j: 4 }, table: 1, sitFacing: 'sw' },
  { chair: { i: 5, j: 4 }, table: 2, sitFacing: 'sw' },
  { chair: { i: 5, j: 2 }, table: 0, sitFacing: 'nw' },
  { chair: { i: 2, j: 6 }, table: 1, sitFacing: 'ne' },
  { chair: { i: 4, j: 5 }, table: 2, sitFacing: 'se' },
];
export const CAT_SPOTS: Tile[] = [
  { i: 0, j: 2 }, { i: 0, j: 6 }, { i: 3, j: 6 }, { i: 7, j: 3 }, { i: 6, j: 6 },
];
/** floor-standing decorations that occupy a tile when placed */
export const DECOR_TILES: Record<string, Tile> = {
  plant: { i: 7, j: 7 },
  floorplant: { i: 0, j: 7 },
  barrel: { i: 7, j: 0 },
  coatrack: { i: 0, j: 0 },
  crates: { i: 7, j: 1 },
  aframe: { i: 1, j: 7 },
};

export const tileKey = (t: Tile) => `${t.i},${t.j}`;

export function tileCenter(t: Tile): { x: number; y: number } {
  return { x: (t.i - t.j) * TILE_HALF_W, y: (t.i + t.j) * TILE_HALF_H + TILE_HALF_H };
}

export function depthOf(t: Tile): number { return t.i + t.j; }

/** continuous i+j depth for a scene point (inverse of tileCenter's y) */
export function depthAt(_x: number, y: number): number {
  return (y - TILE_HALF_H) / TILE_HALF_H;
}

export function facingOf(a: Tile, b: Tile): Facing {
  if (b.i > a.i) return 'se';
  if (b.i < a.i) return 'nw';
  if (b.j > a.j) return 'sw';
  return 'ne';
}

/** scene coords → % offsets inside the scene box (which shares VIEW's aspect) */
export function toPct(x: number, y: number): { left: number; top: number } {
  return { left: ((x - VIEW.x) / VIEW.w) * 100, top: ((y - VIEW.y) / VIEW.h) * 100 };
}

export function blockedTiles(seatCount: number, decorations: string[]): Set<string> {
  const b = new Set<string>();
  for (const t of COUNTER_TILES) b.add(tileKey(t));
  for (const t of TABLES) b.add(tileKey(t));
  SEATS.slice(0, seatCount).forEach((s) => b.add(tileKey(s.chair)));
  for (const d of decorations) if (DECOR_TILES[d]) b.add(tileKey(DECOR_TILES[d]));
  return b;
}

/** BFS, 4-neighbor. `from`/`to` are exempt from `blocked`. Returns inclusive path or null. */
export function findPath(from: Tile, to: Tile, blocked: Set<string>): Tile[] | null {
  if (from.i === to.i && from.j === to.j) return [from];
  const prev = new Map<string, string>();
  const seen = new Set<string>([tileKey(from)]);
  const queue: Tile[] = [from];
  while (queue.length) {
    const cur = queue.shift()!;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const n = { i: cur.i + di, j: cur.j + dj };
      const k = tileKey(n);
      if (n.i < 0 || n.j < 0 || n.i >= GRID || n.j >= GRID || seen.has(k)) continue;
      const isGoal = n.i === to.i && n.j === to.j;
      if (!isGoal && blocked.has(k)) continue;
      seen.add(k);
      prev.set(k, tileKey(cur));
      if (isGoal) {
        const path: Tile[] = [n];
        let at = k;
        while (at !== tileKey(from)) {
          at = prev.get(at)!;
          const [i, j] = at.split(',').map(Number);
          path.unshift({ i, j });
        }
        return path;
      }
      queue.push(n);
    }
  }
  return null;
}

/** Position along a path at `prog` (fractional tiles traversed). */
export function walkerAt(path: Tile[], prog: number) {
  const last = path.length - 1;
  if (last <= 0 || prog >= last) {
    const c = tileCenter(path[last]);
    const f: Facing = last > 0 ? facingOf(path[last - 1], path[last]) : 'sw';
    return { ...c, depth: depthAt(c.x, c.y), facing: f, done: true };
  }
  const idx = Math.floor(prog);
  const t = prog - idx;
  const a = tileCenter(path[idx]);
  const b = tileCenter(path[idx + 1]);
  const x = a.x + (b.x - a.x) * t;
  const y = a.y + (b.y - a.y) * t;
  return { x, y, depth: depthAt(x, y), facing: facingOf(path[idx], path[idx + 1]), done: false };
}
