import { useEffect, useRef, useState, useCallback } from 'react';
import { useGame } from '../state/gameStore';
import { CUSTOMER_MAP } from '../data/customers';
import { RECIPE_MAP } from '../data/recipes';
import type { RecipeStep } from '../game/types';
import { sfx } from '../utils/audio';

function labelFor(a: number) {
  if (a >= 0.9) return 'Perfect!';
  if (a >= 0.75) return 'Great!';
  if (a >= 0.55) return 'Good';
  if (a >= 0.3) return 'Okay';
  return 'Oops';
}
function starsFor(a: number) {
  if (a >= 0.88) return 5;
  if (a >= 0.72) return 4;
  if (a >= 0.52) return 3;
  if (a >= 0.3) return 2;
  return 1;
}

export default function PrepGame() {
  const activeUid = useGame((s) => s.activeUid);
  const customers = useGame((s) => s.customers);
  const upgrades = useGame((s) => s.upgrades);
  const complete = useGame((s) => s.completeOrder);
  const close = useGame((s) => s.closePrep);

  const c = customers.find((x) => x.uid === activeUid);
  const [idx, setIdx] = useState(0);
  const [results, setResults] = useState<number[]>([]);
  const [flash, setFlash] = useState<{ acc: number; label: string } | null>(null);
  const [finishing, setFinishing] = useState(false);

  // reset when a new customer opens
  useEffect(() => {
    setIdx(0); setResults([]); setFlash(null); setFinishing(false);
  }, [activeUid]);

  // Escape closes the prep view
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [close]);

  const finish = useCallback((all: number[]) => {
    if (!c) return;
    setFinishing(true);
    const avg = all.reduce((s, v) => s + v, 0) / all.length;
    const stars = starsFor(avg);
    setTimeout(() => complete(c.uid, stars), 900);
  }, [c, complete]);

  if (!c) return null;
  const def = CUSTOMER_MAP[c.defId];
  const recipe = RECIPE_MAP[c.recipeId];
  const steps = recipe.steps;
  const step = steps[idx];
  const fillFrac = results.length / steps.length;

  const onStepDone = (acc: number) => {
    const label = labelFor(acc);
    setFlash({ acc, label });
    const next = [...results, acc];
    setResults(next);
    setTimeout(() => {
      setFlash(null);
      if (idx + 1 >= steps.length) finish(next);
      else setIdx(idx + 1);
    }, 750);
  };

  const finalStars = finishing ? starsFor(results.reduce((s, v) => s + v, 0) / results.length) : 0;

  return (
    <div className="prep-overlay">
      <div className="prep-card panel grain">
        <button className="prep-close" onClick={close} aria-label="Cancel">✕</button>

        <div className="prep-header">
          <div className="prep-title">
            <span className="prep-emoji">{recipe.emoji}</span>
            <div>
              <h3>{recipe.name}</h3>
              <small>for {def.name} · {def.title}</small>
            </div>
          </div>
          <div className="prep-steps-dots">
            {steps.map((s, i) => (
              <span key={i} className={`dot ${i < results.length ? 'done' : ''} ${i === idx && !finishing ? 'cur' : ''}`} />
            ))}
          </div>
        </div>

        <div className="prep-body">
          {/* Cup illustration filling up */}
          <div className="prep-cup-wrap">
            <Cup tint={recipe.tint} fill={finishing ? 1 : fillFrac} food={recipe.category === 'food'} emoji={recipe.emoji} />
          </div>

          {/* Interaction area */}
          <div className="prep-action">
            {finishing ? (
              <div className="prep-final">
                <div className="final-stars">{'⭐'.repeat(finalStars)}{'☆'.repeat(5 - finalStars)}</div>
                <p>Serving it up…</p>
              </div>
            ) : flash ? (
              <div className={`prep-flash ${flash.acc >= 0.75 ? 'great' : flash.acc >= 0.3 ? 'ok' : 'bad'}`}>
                {flash.label}
              </div>
            ) : (
              <Mechanic key={idx} step={step} upgrades={upgrades} onDone={onStepDone} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------
// Cup illustration
// ------------------------------------------------------------
function Cup({ tint, fill, food, emoji }: { tint: string; fill: number; food: boolean; emoji: string }) {
  if (food) {
    return (
      <div className="food-plate">
        <div className="plate" />
        <div className="food-emoji" style={{ opacity: 0.3 + fill * 0.7, transform: `scale(${0.7 + fill * 0.4})` }}>{emoji}</div>
      </div>
    );
  }
  return (
    <svg viewBox="0 0 120 140" className="cup-svg">
      {/* steam */}
      {fill > 0.5 && (
        <g className="cup-steam">
          <path d="M50 24 q-6 -10 0 -20" stroke="#d9c3a5" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <path d="M66 24 q6 -10 0 -20" stroke="#d9c3a5" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        </g>
      )}
      {/* saucer */}
      <ellipse cx="60" cy="130" rx="42" ry="8" fill="#e6d4b4" />
      {/* cup body */}
      <path d="M28 44 h64 l-6 66 a20 20 0 0 1 -20 18 h-12 a20 20 0 0 1 -20 -18 Z" fill="#fffdf6" stroke="#e6d4b4" strokeWidth="2.5" />
      {/* handle */}
      <path d="M92 60 a18 18 0 0 1 0 34" fill="none" stroke="#fffdf6" strokeWidth="9" strokeLinecap="round" />
      <path d="M92 60 a18 18 0 0 1 0 34" fill="none" stroke="#e6d4b4" strokeWidth="2.5" strokeLinecap="round" />
      {/* liquid */}
      <clipPath id="cupClip">
        <path d="M28 44 h64 l-6 66 a20 20 0 0 1 -20 18 h-12 a20 20 0 0 1 -20 -18 Z" />
      </clipPath>
      <g clipPath="url(#cupClip)">
        <rect x="20" y={112 - fill * 74} width="80" height="120" fill={tint} className="cup-liquid" />
        <ellipse cx="60" cy={112 - fill * 74} rx="34" ry="6" fill="#fff" opacity="0.22" />
      </g>
    </svg>
  );
}

// ------------------------------------------------------------
// Mechanic dispatcher
// ------------------------------------------------------------
function Mechanic({ step, upgrades, onDone }: { step: RecipeStep; upgrades: Record<string, number>; onDone: (a: number) => void }) {
  if (step.kind === 'steam') return <HoldSteam label={step.label} bonus={upgrades.milkstation ?? 0} onDone={onDone} />;
  if (step.kind === 'whisk') return <WhiskTap label={step.label} onDone={onDone} />;
  if (step.kind === 'plate') return <PlateTap label={step.label} bonus={upgrades.oven ?? 0} onDone={onDone} />;
  return <TapTiming label={step.label} bonus={upgrades.machine ?? 0} onDone={onDone} />;
}

// --- Tap timing: stop the sweeping marker in the sweet zone ---
function TapTiming({ label, bonus, onDone }: { label: string; bonus: number; onDone: (a: number) => void }) {
  const [pos, setPos] = useState(0);
  const start = useRef(performance.now());
  const done = useRef(false);
  const tol = 0.13 + bonus * 0.05; // sweet-zone half-width
  const speed = 0.9; // cycles/sec

  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const t = (performance.now() - start.current) / 1000;
      const tri = Math.abs(((t * speed) % 1) * 2 - 1); // 0..1..0
      setPos(tri);
      if (!done.current) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const tap = () => {
    if (done.current) return;
    done.current = true;
    const acc = Math.max(0, 1 - Math.abs(pos - 0.5) / tol);
    sfx.pour();
    onDone(acc);
  };

  return (
    <div className="mech">
      <p className="mech-label">{label} — tap in the green!</p>
      <button className="mech-bar" onClick={tap} aria-label={label}>
        <span className="mech-zone" style={{ left: `${(0.5 - tol) * 100}%`, width: `${tol * 200}%` }} />
        <span className="mech-marker" style={{ left: `${pos * 100}%` }} />
      </button>
      <div className="mech-hint">timing ⏱</div>
    </div>
  );
}

// --- Hold steam: release inside the warm band ---
function HoldSteam({ label, bonus, onDone }: { label: string; bonus: number; onDone: (a: number) => void }) {
  const [temp, setTemp] = useState(0);
  const holding = useRef(false);
  const done = useRef(false);
  const lo = 0.62 - bonus * 0.05;
  const hi = 0.86 + bonus * 0.04;

  useEffect(() => {
    let raf = 0; let last = performance.now();
    const loop = () => {
      const now = performance.now(); const dt = (now - last) / 1000; last = now;
      setTemp((t) => {
        let nt = t + (holding.current ? dt * 0.5 : -dt * 0.25);
        return Math.max(0, Math.min(1.1, nt));
      });
      if (!done.current) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const release = () => {
    if (done.current || !holding.current) { holding.current = false; return; }
    holding.current = false; done.current = true;
    const mid = (lo + hi) / 2; const half = (hi - lo) / 2;
    const acc = Math.max(0, 1 - Math.abs(temp - mid) / (half + 0.06));
    sfx.steam();
    onDone(acc);
  };

  return (
    <div className="mech">
      <p className="mech-label">{label} — hold, release when warm</p>
      <div className="steam-gauge">
        <span className="steam-band" style={{ bottom: `${lo * 100}%`, height: `${(hi - lo) * 100}%` }} />
        <span className="steam-fill" style={{ height: `${Math.min(100, temp * 100)}%`, background: temp > hi ? 'var(--bad)' : 'var(--caramel)' }} />
      </div>
      <button
        className="mech-hold"
        onPointerDown={(e) => { e.preventDefault(); holding.current = true; sfx.steam(); }}
        onPointerUp={release}
        onPointerLeave={release}
      >
        {temp > hi ? '🥵 too hot!' : 'HOLD to steam ♨'}
      </button>
    </div>
  );
}

// --- Whisk: tap fast to fill toward the target ---
function WhiskTap({ label, onDone }: { label: string; onDone: (a: number) => void }) {
  const [meter, setMeter] = useState(0);
  const [left, setLeft] = useState(4);
  const done = useRef(false);
  const meterRef = useRef(0);
  const target = 0.85;

  useEffect(() => {
    const iv = setInterval(() => setLeft((l) => Math.max(0, +(l - 0.1).toFixed(1))), 100);
    return () => clearInterval(iv);
  }, []);
  useEffect(() => {
    if (left <= 0 && !done.current) {
      done.current = true;
      onDone(Math.min(1, meterRef.current / target));
    }
  }, [left, onDone]);

  const tap = () => {
    if (done.current) return;
    meterRef.current = Math.min(1, meterRef.current + 0.08);
    setMeter(meterRef.current);
    sfx.whisk();
    if (meterRef.current >= 0.999) {
      done.current = true;
      onDone(1);
    }
  };

  return (
    <div className="mech">
      <p className="mech-label">{label} — tap fast! ({left.toFixed(1)}s)</p>
      <div className="whisk-track">
        <span className="whisk-target" style={{ left: `${target * 100}%` }} />
        <span className="whisk-fill" style={{ width: `${meter * 100}%` }} />
      </div>
      <button className="mech-tap-btn" onClick={tap}>🥄 whisk!</button>
    </div>
  );
}

// --- Plate: a couple of well-timed taps ---
function PlateTap({ label, bonus, onDone }: { label: string; bonus: number; onDone: (a: number) => void }) {
  return <TapTiming label={label} bonus={bonus + 1} onDone={onDone} />;
}
