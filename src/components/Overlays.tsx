import { useGame } from '../state/gameStore';
import { ACHIEVEMENTS, LEVELS, WEATHER_INFO } from '../data/misc';
import { sfx } from '../utils/audio';

// ---------- Toasts ----------
export function Toasts() {
  const toasts = useGame((s) => s.toasts);
  const dismiss = useGame((s) => s.dismissToast);
  return (
    <div className="toast-wrap">
      {toasts.map((t) => (
        <div key={t.id} className="toast grain" onClick={() => dismiss(t.id)}>
          <span className="toast-ico">{t.icon}</span>
          <span>{t.text}</span>
        </div>
      ))}
    </div>
  );
}

// ---------- Settings ----------
export function SettingsModal() {
  const panel = useGame((s) => s.panel);
  const settings = useGame((s) => s.settings);
  const toggle = useGame((s) => s.toggleSetting);
  const setVolume = useGame((s) => s.setVolume);
  const openPanel = useGame((s) => s.openPanel);
  const resetSave = useGame((s) => s.resetSave);
  const goMenu = useGame((s) => s.goMenu);
  if (panel !== 'settings') return null;

  return (
    <Modal onClose={() => openPanel(null)}>
      <h2 className="modal-title">⚙ Settings</h2>
      <div className="set-row">
        <label>🎵 Music</label>
        <Switch on={settings.music} onClick={() => toggle('music')} />
      </div>
      <input className="slider" type="range" min={0} max={1} step={0.05}
        value={settings.musicVol} onChange={(e) => setVolume('musicVol', +e.target.value)} disabled={!settings.music} />
      <div className="set-row">
        <label>🔔 Sound Effects</label>
        <Switch on={settings.sfx} onClick={() => toggle('sfx')} />
      </div>
      <input className="slider" type="range" min={0} max={1} step={0.05}
        value={settings.sfxVol} onChange={(e) => setVolume('sfxVol', +e.target.value)} disabled={!settings.sfx} />
      <div className="set-row">
        <label>🍃 Reduced Motion</label>
        <Switch on={settings.reducedMotion} onClick={() => toggle('reducedMotion')} />
      </div>

      <div className="set-actions">
        <button className="btn ghost" onClick={() => { openPanel(null); goMenu(); }}>🏠 Main Menu</button>
        <button className="btn" onClick={() => {
          if (confirm('Reset all café progress? This cannot be undone.')) { resetSave(); }
        }}>🗑 Reset Save</button>
      </div>
      <p className="credits">Cozy Café · made with warmth ☕</p>
    </Modal>
  );
}

// ---------- Day Summary ----------
export function DaySummaryModal() {
  const panel = useGame((s) => s.panel);
  const summary = useGame((s) => s.summary);
  const openDay = useGame((s) => s.openDay);
  const openPanel = useGame((s) => s.openPanel);
  if (panel !== 'summary' || !summary) return null;

  return (
    <Modal>
      <div className="summary-badge">☕</div>
      <h2 className="modal-title">Day {summary.day} Complete</h2>
      <div className="summary-stats">
        <Row label="Customers" value={summary.customers} />
        <Row label="Orders" value={summary.orders} />
        <Row label="Revenue" value={`☕ ${summary.revenue}`} />
        <Row label="Tips" value={`☕ ${summary.tips}`} />
        <Row label="Rating" value={`⭐ ${summary.rating.toFixed(1)}`} />
      </div>
      <div className="summary-highlight grain">
        <em>“{summary.highlight}”</em>
      </div>
      <button className="btn primary big-btn" onClick={() => { sfx.pop(); openPanel(null); openDay(); }}>
        ☀️ Open Café — Next Day
      </button>
    </Modal>
  );
}

// ---------- Achievement popup ----------
export function AchievementPopup() {
  const panel = useGame((s) => s.panel);
  const id = useGame((s) => s.lastAchievement);
  const openPanel = useGame((s) => s.openPanel);
  if (panel !== 'achievement' || !id) return null;
  const a = ACHIEVEMENTS.find((x) => x.id === id);
  if (!a) return null;
  return (
    <Modal onClose={() => openPanel(null)}>
      <div className="ach-pop-emoji">{a.emoji}</div>
      <p className="ach-pop-kicker">Achievement Unlocked!</p>
      <h2 className="modal-title">{a.name}</h2>
      <p className="ach-pop-desc">{a.desc}</p>
      <button className="btn primary big-btn" onClick={() => openPanel(null)}>Lovely ♥</button>
    </Modal>
  );
}

// ---------- Level up popup ----------
export function LevelUpPopup() {
  const panel = useGame((s) => s.panel);
  const to = useGame((s) => s.levelUpTo);
  const openPanel = useGame((s) => s.openPanel);
  if (panel !== 'levelup' || !to) return null;
  const L = LEVELS.find((l) => l.level === to);
  return (
    <Modal onClose={() => openPanel(null)}>
      <div className="levelup-burst">✨</div>
      <p className="ach-pop-kicker">Your café grew!</p>
      <h2 className="modal-title">Level {to} · {L?.name}</h2>
      <p className="ach-pop-desc">New guests, recipes & more seating are opening up. Keep it cozy!</p>
      <button className="btn primary big-btn" onClick={() => openPanel(null)}>Yay! ☕</button>
    </Modal>
  );
}

// ---------- shared ----------
function Modal({ children, onClose }: { children: React.ReactNode; onClose?: () => void }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal panel grain" onClick={(e) => e.stopPropagation()}>
        {onClose && <button className="modal-x" onClick={onClose} aria-label="Close">✕</button>}
        {children}
      </div>
    </div>
  );
}
function Switch({ on, onClick }: { on: boolean; onClick: () => void }) {
  return (
    <button className={`switch ${on ? 'on' : ''}`} onClick={onClick} role="switch" aria-checked={on}>
      <span className="switch-knob" />
    </button>
  );
}
function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return <div className="sum-row"><span>{label}</span><strong>{value}</strong></div>;
}
