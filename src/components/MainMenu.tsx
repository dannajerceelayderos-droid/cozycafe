import { useState } from 'react';
import { useGame } from '../state/gameStore';
import { RECIPES } from '../data/recipes';
import { unlockAudio, sfx } from '../utils/audio';

export default function MainMenu() {
  const hasSave = useGame((s) => s.hasSave);
  const day = useGame((s) => s.day);
  const newGame = useGame((s) => s.newGame);
  const startGame = useGame((s) => s.startGame);
  const [showRecipes, setShowRecipes] = useState(false);

  const play = () => {
    unlockAudio();
    sfx.bell();
    if (hasSave) startGame(); else newGame();
  };

  return (
    <div className="menu grain">
      {/* soft sky + sun */}
      <div className="menu-sky" />
      <div className="menu-sun" />
      <div className="menu-clouds" aria-hidden><span/><span/><span/></div>

      {/* illustrated café storefront */}
      <div className="menu-cafe">
        <div className="awning" aria-hidden>
          {Array.from({ length: 9 }).map((_, i) => <span key={i} />)}
        </div>
        <div className="storefront grain">
          <div className="store-window">
            <div className="store-glow" />
            <span className="store-emoji">☕</span>
          </div>
          <div className="store-window">
            <div className="store-glow" />
            <span className="store-emoji">🍰</span>
          </div>
          <div className="store-door">
            <span className="door-open-sign">OPEN</span>
          </div>
        </div>
        <div className="menu-plants" aria-hidden><span>🪴</span><span>🌿</span></div>
      </div>

      {/* title + buttons */}
      <div className="menu-front">
        <h1 className="menu-title">Cozy&nbsp;Café</h1>
        <p className="menu-tag">a warm little corner of your own ☕</p>

        <div className="menu-buttons">
          <button className="btn primary menu-play" onClick={play}>
            ▶ {hasSave ? `Continue · Day ${day}` : 'Play'}
          </button>
          {hasSave && (
            <button className="btn" onClick={() => { if (confirm('Start a fresh café? Your current save will be replaced.')) { sfx.pop(); newGame(); } }}>
              🌱 New Café
            </button>
          )}
          <button className="btn" onClick={() => { sfx.click(); setShowRecipes(true); }}>📖 Recipes</button>
        </div>
      </div>

      {showRecipes && (
        <div className="modal-backdrop" onClick={() => setShowRecipes(false)}>
          <div className="modal panel grain" onClick={(e) => e.stopPropagation()}>
            <button className="modal-x" onClick={() => setShowRecipes(false)}>✕</button>
            <h2 className="modal-title">📖 The Menu</h2>
            <div className="menu-recipe-list">
              {RECIPES.map((r) => (
                <div key={r.id} className="menu-recipe-row">
                  <span>{r.emoji} {r.name}</span>
                  <small>☕ {r.price}</small>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <footer className="menu-foot">made with warmth · your progress saves automatically</footer>
    </div>
  );
}
