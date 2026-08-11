import { useState } from 'react';
import { useConvexAuth } from 'convex/react';
import { useGame } from '../state/gameStore';
import { RECIPES } from '../data/recipes';
import { unlockAudio, sfx } from '../utils/audio';
import { cloudEnabled } from '../cloud/convexClient';
import { chooseGuest, hasChosenGuest } from '../cloud/guestChoice';
import { menuMode } from '../cloud/menuMode';
import AccountPanel from './AccountPanel';

interface ButtonProps {
  play: () => void;
  openRecipes: () => void;
  openAccount?: () => void;
}

/** The regular menu stack: continue/play, new café, recipes, cloud account. */
function MenuButtons({ play, openRecipes, openAccount }: ButtonProps) {
  const hasSave = useGame((s) => s.hasSave);
  const day = useGame((s) => s.day);
  const newGame = useGame((s) => s.newGame);

  return (
    <div className="menu-buttons">
      <button className="btn primary menu-play" onClick={play}>
        ▶ {hasSave ? `Continue · Day ${day}` : 'Play'}
      </button>
      {hasSave && (
        <button className="btn" onClick={() => { if (confirm('Start a fresh café? Your current save will be replaced.')) { sfx.pop(); newGame(); } }}>
          🌱 New Café
        </button>
      )}
      <button className="btn" onClick={openRecipes}>📖 Recipes</button>
      {openAccount && (
        <button className="btn" onClick={openAccount}>☁️ Cloud Save</button>
      )}
    </div>
  );
}

/** First-visit choice: tie the café to an account, or keep it on this device. */
function GateButtons(props: { onSignIn: () => void; onGuest: () => void; openRecipes: () => void }) {
  return (
    <div className="menu-buttons">
      <button className="btn primary menu-play" onClick={props.onSignIn}>☁️ Sign in</button>
      <button className="btn" onClick={props.onGuest}>▶ Play as guest</button>
      <button className="btn" onClick={props.openRecipes}>📖 Recipes</button>
      <p className="menu-gate-hint">
        Sign in to keep your café safe online and play it anywhere.
        Guest cafés save to this browser only — you can sign in later anytime.
      </p>
    </div>
  );
}

/** Only mounted when Convex is configured — may call cloud hooks. */
function CloudButtons(props: Required<ButtonProps>) {
  const { isLoading, isAuthenticated } = useConvexAuth();
  const [guestChosen, setGuestChosen] = useState(hasChosenGuest);
  const mode = menuMode({ isLoading, isAuthenticated, guestChosen });

  if (mode === 'loading') {
    return (
      <div className="menu-buttons">
        <button className="btn primary menu-play" disabled>☕ brewing…</button>
      </div>
    );
  }
  if (mode === 'gate') {
    return (
      <GateButtons
        onSignIn={props.openAccount}
        onGuest={() => { chooseGuest(); setGuestChosen(true); props.play(); }}
        openRecipes={props.openRecipes}
      />
    );
  }
  return <MenuButtons {...props} />;
}

export default function MainMenu() {
  const hasSave = useGame((s) => s.hasSave);
  const newGame = useGame((s) => s.newGame);
  const startGame = useGame((s) => s.startGame);
  const [showRecipes, setShowRecipes] = useState(false);
  const [showAccount, setShowAccount] = useState(false);

  const play = () => {
    unlockAudio();
    sfx.bell();
    if (hasSave) startGame(); else newGame();
  };
  const openRecipes = () => { sfx.click(); setShowRecipes(true); };
  const openAccount = () => { sfx.click(); setShowAccount(true); };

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

        {cloudEnabled ? (
          <CloudButtons play={play} openRecipes={openRecipes} openAccount={openAccount} />
        ) : (
          <MenuButtons play={play} openRecipes={openRecipes} />
        )}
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

      {cloudEnabled && showAccount && <AccountPanel onClose={() => setShowAccount(false)} />}

      <footer className="menu-foot">made with warmth · your progress saves automatically</footer>
    </div>
  );
}
