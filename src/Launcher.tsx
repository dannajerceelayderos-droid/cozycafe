import { Suspense, lazy, useState } from 'react';
import PetApp from './pet/PetApp';
import './pet/pet.css';

const CafeGame = lazy(() => import('./CafeGame'));

type Game = 'pet' | 'cafe' | null;
const KEY = 'active-game-v1';

export default function Launcher() {
  const [game, setGame] = useState<Game>(() => (localStorage.getItem(KEY) as Game) ?? null);

  const choose = (g: Game) => {
    if (g) localStorage.setItem(KEY, g);
    else localStorage.removeItem(KEY);
    setGame(g);
  };

  if (game === 'pet') return <PetApp onExit={() => choose(null)} />;
  if (game === 'cafe')
    return (
      <Suspense fallback={<div className="launcher"><div className="launcher-inner"><p className="launcher-sub">Warming up the café…</p></div></div>}>
        <CafeGame />
      </Suspense>
    );

  return (
    <div className="launcher">
      <div className="launcher-inner">
        <h1 className="launcher-title">Cozy Corner 🌿</h1>
        <p className="launcher-sub">Two little worlds to unwind in. Pick one to play.</p>
        <div className="launcher-cards">
          <button className="launch-card" onClick={() => choose('pet')}>
            <span className="launch-emoji">🐣</span>
            <span className="launch-name">My Little Pet</span>
            <span className="launch-desc">Raise a cozy desktop companion that lives in its own little room.</span>
          </button>
          <button className="launch-card" onClick={() => choose('cafe')}>
            <span className="launch-emoji">☕</span>
            <span className="launch-name">Cozy Café</span>
            <span className="launch-desc">Tend a warm hand-painted café, one cup at a time.</span>
          </button>
        </div>
      </div>
    </div>
  );
}
