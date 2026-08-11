import { useEffect, useMemo, useState } from 'react';
import { useGame, seatsForLevel, levelForRenown } from '../state/gameStore';
import CafeCustomer from './CafeCustomer';
import CatSprite from './CatSprite';

// Seat coordinates (character center, % of scene)
const SEATS = [
  { x: 30, y: 72 },
  { x: 66, y: 70 },
  { x: 16, y: 88 },
  { x: 48, y: 90 },
  { x: 82, y: 88 },
  { x: 90, y: 66 },
];

const CAT_SPOTS = [
  { x: 8, y: 60 }, { x: 50, y: 55 }, { x: 84, y: 52 }, { x: 24, y: 64 },
];

const DECOR_SLOTS: Record<string, { left: string; top: string; size: number }> = {
  plant:    { left: '4%',  top: '46%', size: 74 },
  flowers:  { left: '70%', top: '30%', size: 40 },
  painting: { left: '38%', top: '14%', size: 46 },
  books:    { left: '86%', top: '40%', size: 44 },
  lamp:     { left: '60%', top: '6%',  size: 40 },
  clock:    { left: '18%', top: '12%', size: 42 },
  bunting:  { left: '0',   top: '2%',  size: 0 },
  rug:      { left: '30%', top: '80%', size: 0 },
};

export default function CafeScene() {
  const customers = useGame((s) => s.customers);
  const renown = useGame((s) => s.renown);
  const cat = useGame((s) => s.cat);
  const decorations = useGame((s) => s.decorations);
  const weather = useGame((s) => s.weather);
  const floatCoins = useGame((s) => s.floatCoins);
  const select = useGame((s) => s.selectCustomer);
  const reduced = useGame((s) => s.settings.reducedMotion);

  const level = levelForRenown(renown);
  const seats = seatsForLevel(level);

  // Cat wanders between spots
  const [catSpot, setCatSpot] = useState(0);
  useEffect(() => {
    if (!cat || reduced) return;
    const id = setInterval(() => setCatSpot((s) => (s + 1) % CAT_SPOTS.length), 6500);
    return () => clearInterval(id);
  }, [cat, reduced]);

  const motes = useMemo(() => Array.from({ length: 14 }, (_, i) => ({
    id: i,
    left: 20 + Math.random() * 55,
    top: 8 + Math.random() * 45,
    delay: Math.random() * 8,
    dur: 7 + Math.random() * 8,
    size: 3 + Math.random() * 4,
  })), []);

  return (
    <div className={`cafe-scene weather-${weather} grain`}>
      {/* ---------- WALL ---------- */}
      <div className="wall" />

      {/* ---------- WINDOW ---------- */}
      <div className="window">
        <div className="window-sky">
          <div className="sun" />
          <div className="hill hill-a" />
          <div className="hill hill-b" />
          <svg className="tree" viewBox="0 0 120 120" preserveAspectRatio="none">
            <ellipse cx="30" cy="46" rx="30" ry="34" fill="#9db884" />
            <ellipse cx="90" cy="52" rx="34" ry="30" fill="#89a86f" />
            <ellipse cx="60" cy="38" rx="26" ry="28" fill="#aecb90" />
          </svg>
        </div>
        <div className="window-frame" />
        {weather === 'rainy' && <div className="rain" aria-hidden />}
      </div>

      {/* sunbeam */}
      {weather !== 'rainy' && weather !== 'evening' && <div className="sunbeam" aria-hidden />}

      {/* ---------- dust motes ---------- */}
      <div className="motes" aria-hidden>
        {motes.map((m) => (
          <span key={m.id} className="mote" style={{
            left: `${m.left}%`, top: `${m.top}%`, width: m.size, height: m.size,
            animationDelay: `${m.delay}s`, animationDuration: `${m.dur}s`,
          }} />
        ))}
      </div>

      {/* ---------- SHELF (left) ---------- */}
      <div className="shelf">
        <div className="jar j1" /><div className="jar j2" /><div className="jar j3" />
        <div className="shelf-plank" />
      </div>

      {/* ---------- COUNTER + MACHINE (right/front) ---------- */}
      <div className="counter">
        <div className="counter-top" />
        <div className="counter-body grain" />
        {/* espresso machine */}
        <svg className="machine" viewBox="0 0 120 100">
          <rect x="14" y="30" width="92" height="46" rx="10" fill="var(--cafe-accent)" />
          <rect x="14" y="30" width="92" height="16" rx="8" fill="#fff" opacity="0.18" />
          <rect x="24" y="16" width="72" height="20" rx="8" fill="#b6784f" />
          <circle cx="34" cy="52" r="6" fill="#f8efdd" />
          <circle cx="34" cy="52" r="2.5" fill="#8a5a3a" />
          <rect x="52" y="60" width="30" height="8" rx="4" fill="#7c5334" />
          <rect x="60" y="68" width="14" height="12" rx="3" fill="#5b4636" />
          <rect x="88" y="40" width="10" height="26" rx="4" fill="#8a5a3a" />
          {/* steam wisps */}
          <g className="machine-steam">
            <path d="M42 24 q-3 -6 0 -11 q3 -5 0 -10" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" opacity="0.55" />
            <path d="M52 24 q3 -6 0 -11 q-3 -5 0 -10" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" opacity="0.4" />
          </g>
        </svg>
        {/* pastry case */}
        <div className="pastry-case grain">
          <span>🥐</span><span>🍰</span><span>🍪</span>
        </div>
      </div>

      {/* ---------- hanging lamps ---------- */}
      <div className="lamp-row" aria-hidden>
        <div className="hang-lamp l1"><span className="cord" /><span className="shade" /></div>
        <div className="hang-lamp l2"><span className="cord" /><span className="shade" /></div>
      </div>

      {/* ---------- decorations ---------- */}
      {decorations.includes('bunting') && (
        <div className="bunting" aria-hidden>
          {['#e7b4ad', '#a7bd97', '#f4d9a0', '#b9d1da', '#f0c3a0', '#c4ddc9'].map((c, i) => (
            <span key={i} style={{ background: c }} />
          ))}
        </div>
      )}
      {decorations.includes('rug') && <div className="rug" aria-hidden />}
      {Object.entries(DECOR_SLOTS).map(([id, slot]) =>
        decorations.includes(id) && slot.size > 0 ? (
          <div key={id} className="decor" style={{ left: slot.left, top: slot.top, fontSize: slot.size }}>
            {DECOR_EMOJI[id]}
          </div>
        ) : null,
      )}

      {/* ---------- door ---------- */}
      <div className="door" aria-hidden>
        <div className="door-panel" />
        <div className="door-window" />
        <div className="door-sign">Open</div>
      </div>

      {/* ---------- CAT ---------- */}
      {cat && (
        <div className="cat-holder" style={{
          left: `${CAT_SPOTS[catSpot].x}%`, top: `${CAT_SPOTS[catSpot].y}%`,
        }}>
          <CatSprite size={78} />
        </div>
      )}

      {/* ---------- CUSTOMERS ---------- */}
      {customers.map((c) => {
        const seat = SEATS[c.seat % SEATS.length];
        return <CafeCustomer key={c.uid} c={c} x={seat.x} y={seat.y} onSelect={select} />;
      })}

      {/* ---------- floating coins ---------- */}
      {floatCoins.map((f) => {
        const seat = SEATS[f.seat % SEATS.length];
        return (
          <div key={f.id} className="float-coin" style={{ left: `${seat.x}%`, top: `${seat.y - 10}%` }}>
            +{f.amount} ☕
          </div>
        );
      })}

      {/* empty-café hint */}
      {customers.length === 0 && (
        <div className="empty-hint">
          <span>The café is quiet…</span>
          <small>guests will wander in soon ☕</small>
        </div>
      )}
    </div>
  );
}

const DECOR_EMOJI: Record<string, string> = {
  plant: '🪴', flowers: '🌷', painting: '🖼️', books: '📚', lamp: '💡', clock: '🕰️',
};
