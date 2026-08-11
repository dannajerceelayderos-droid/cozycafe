import { useGame, levelForRenown, seatsForLevel } from '../state/gameStore';
import { WEATHER_INFO, LEVELS } from '../data/misc';

export default function TopBar() {
  const coins = useGame((s) => s.coins);
  const day = useGame((s) => s.day);
  const weather = useGame((s) => s.weather);
  const renown = useGame((s) => s.renown);
  const dayTime = useGame((s) => s.dayTime);
  const dayLength = useGame((s) => s.dayLength);
  const dayActive = useGame((s) => s.dayActive);
  const openPanel = useGame((s) => s.openPanel);

  const level = levelForRenown(renown);
  const levelName = LEVELS.find((l) => l.level === level)?.name ?? '';
  const progress = dayActive ? Math.min(1, dayTime / dayLength) : 0;

  return (
    <header className="topbar">
      <div className="tb-left">
        <div className="tb-chip day-chip grain">
          <span className="tb-weather">{WEATHER_INFO[weather].emoji}</span>
          <div className="tb-day">
            <strong>Day {day}</strong>
            <small>{levelName}</small>
          </div>
        </div>
      </div>

      <div className="tb-mid">
        <div className="day-progress" title="Time of day">
          <div className="day-progress-fill" style={{ width: `${progress * 100}%` }} />
          <span className="day-progress-sun" style={{ left: `${progress * 100}%` }}>
            {progress > 0.8 ? '🌆' : progress > 0.45 ? '☀️' : '🌅'}
          </span>
        </div>
      </div>

      <div className="tb-right">
        <div className="tb-chip coin-chip-lg grain">
          <span className="coin-ico">☕</span>
          <strong>{coins.toLocaleString()}</strong>
        </div>
        <button className="tb-gear" onClick={() => openPanel('settings')} aria-label="Settings">⚙</button>
      </div>
    </header>
  );
}
