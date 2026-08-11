import { useEffect, useRef } from 'react';
import { useGame } from '../state/gameStore';

/** Drives the day simulation with requestAnimationFrame. */
export function useGameLoop() {
  const last = useRef<number>(0);
  useEffect(() => {
    let raf = 0;
    const tick = useGame.getState().tick;
    const step = (t: number) => {
      if (!last.current) last.current = t;
      let dt = (t - last.current) / 1000;
      last.current = t;
      if (dt > 0.25) dt = 0.25; // clamp after tab-away
      tick(dt);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);
}
