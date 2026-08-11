import CharacterSprite from './CharacterSprite';
import type { ActiveCustomer } from '../state/gameStore';
import { CUSTOMER_MAP } from '../data/customers';
import { RECIPE_MAP } from '../data/recipes';

interface Props {
  c: ActiveCustomer;
  x: number;
  y: number;
  onSelect: (uid: string) => void;
}

export default function CafeCustomer({ c, x, y, onSelect }: Props) {
  const def = CUSTOMER_MAP[c.defId];
  const recipe = RECIPE_MAP[c.recipeId];
  const frac = Math.max(0, Math.min(1, c.patience / c.patienceMax));
  const low = frac < 0.35;

  const stateClass = `guest guest-${c.state}`;

  return (
    <div
      className={stateClass}
      style={{ left: `${x}%`, top: `${y}%` }}
      onClick={() => c.state === 'waiting' && onSelect(c.uid)}
      role={c.state === 'waiting' ? 'button' : undefined}
      aria-label={c.state === 'waiting' ? `Serve ${def.name}: ${recipe.name}` : def.name}
    >
      {/* speech bubble (floats above head) */}
      {(c.state === 'entering' || c.state === 'served') && (
        <div className="speech">
          {c.line}
          {c.state === 'served' && c.stars ? (
            <div className="speech-stars">{'⭐'.repeat(c.stars)}</div>
          ) : null}
        </div>
      )}

      {/* order card + patience while waiting */}
      {c.state === 'waiting' && (
        <div className={`order-card grain ${low ? 'order-urgent' : ''}`}>
          <div className="order-head">
            <span className="order-emoji">{recipe.emoji}</span>
            <span className="order-name">{recipe.name}</span>
          </div>
          <div className="order-ings">
            {Object.keys(recipe.ingredients).slice(0, 3).map((k) => (
              <span key={k} className="ing-dot" title={k}>{INGRE[k as keyof typeof INGRE]}</span>
            ))}
          </div>
          <div className="patience">
            <span className="pat-heart">{low ? '💗' : '♥'}</span>
            <div className="pat-track">
              <div className="pat-fill" style={{ width: `${frac * 100}%`, background: low ? 'var(--bad)' : 'var(--good)' }} />
            </div>
          </div>
          <div className="tap-hint">tap to make ✨</div>
        </div>
      )}

      {/* character */}
      <div className="guest-body">
        <CharacterSprite skin={def.skin} hair={def.hair} shirt={def.shirt} size={92} />
      </div>

      {/* little café table (in front, at the base) */}
      <div className="guest-table">
        <div className="table-top" />
        <div className="table-leg" />
      </div>
    </div>
  );
}

const INGRE = {
  beans: '🫘', milk: '🥛', matcha: '🍵', chocolate: '🍫', strawberry: '🍓',
  sugar: '🍯', flour: '🌾', butter: '🧈', lemon: '🍋', blueberry: '🫐',
} as const;
