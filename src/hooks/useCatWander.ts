import { useEffect, useRef, useState } from 'react';
import {
  CAT_SPOTS, WALK_SPEED, blockedTiles, findPath, tileCenter, walkerAt, type Tile,
} from '../game/iso';

interface CatState {
  path: Tile[];
  prog: number;
  napping: boolean;
}

/**
 * The café cat saunters between its favorite spots on the same 4-direction
 * grid the guests use, napping in between. Purely presentational.
 */
export function useCatWander(enabled: boolean, seats: number, decorations: string[], reduced: boolean) {
  const [cat, setCat] = useState<CatState>({ path: [CAT_SPOTS[0]], prog: 0, napping: true });
  const ref = useRef(cat);
  ref.current = cat;
  const depsRef = useRef({ seats, decorations });
  depsRef.current = { seats, decorations };

  useEffect(() => {
    if (!enabled || reduced) return;
    let raf = 0;
    let napTimer: ReturnType<typeof setTimeout> | null = null;
    let last = performance.now();

    const nap = () => {
      napTimer = setTimeout(wake, 4000 + Math.random() * 5000);
    };
    const wake = () => {
      const { seats: s, decorations: d } = depsRef.current;
      const from = ref.current.path[ref.current.path.length - 1];
      const options = CAT_SPOTS.filter((t) => t.i !== from.i || t.j !== from.j);
      const to = options[Math.floor(Math.random() * options.length)];
      const path = findPath(from, to, blockedTiles(s, d));
      if (!path) { nap(); return; }
      setCat({ path, prog: 0, napping: false });
      last = performance.now();
      raf = requestAnimationFrame(step);
    };
    const step = (t: number) => {
      const dt = Math.min((t - last) / 1000, 0.25);
      last = t;
      const cur = ref.current;
      const prog = cur.prog + dt * WALK_SPEED * 0.45;
      if (prog >= cur.path.length - 1) {
        setCat({ path: [cur.path[cur.path.length - 1]], prog: 0, napping: true });
        nap();
        return;
      }
      setCat({ ...cur, prog });
      raf = requestAnimationFrame(step);
    };

    nap();
    return () => {
      if (napTimer) clearTimeout(napTimer);
      cancelAnimationFrame(raf);
    };
  }, [enabled, reduced]);

  if (!enabled) return null;
  if (cat.napping || cat.path.length <= 1) {
    const c = tileCenter(cat.path[cat.path.length - 1]);
    return { x: c.x, y: c.y, depth: (cat.path[0].i + cat.path[0].j), napping: true, flip: false };
  }
  const w = walkerAt(cat.path, cat.prog);
  return { x: w.x, y: w.y, depth: w.depth, napping: false, flip: w.facing === 'sw' || w.facing === 'nw' };
}
