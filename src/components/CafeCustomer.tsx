import CharacterSprite from './CharacterSprite';
import type { ActiveCustomer } from '../state/gameStore';
import { CUSTOMER_MAP } from '../data/customers';
import { RECIPE_MAP } from '../data/recipes';
import { SEATS, TABLES, VIEW, depthOf, tileCenter, toPct, walkerAt } from '../game/iso';

interface Props {
  c: ActiveCustomer;
  onSelect: (uid: string) => void;
}

export default function CafeCustomer({ c, onSelect }: Props) {
  const def = CUSTOMER_MAP[c.defId];
  const recipe = RECIPE_MAP[c.recipeId];
  const frac = Math.max(0, Math.min(1, c.patience / c.patienceMax));
  const low = frac < 0.35;

  const walking = c.state === 'entering' || c.state === 'leaving';
  const seatDef = SEATS[c.seat];
  let x: number, y: number, depth: number, facing: string;
  if (walking) {
    const w = walkerAt(c.path, c.prog);
    x = w.x; y = w.y + 8; depth = w.depth; facing = w.facing;
  } else {
    // Sit the guest clearly at the table: lift them so the torso clears the
    // tabletop, and render them in front of their own table so they read as a
    // whole person rather than a head poking out.
    const ch = tileCenter(seatDef.chair);
    const tbl = TABLES[seatDef.table];
    x = ch.x; y = ch.y - 15;
    depth = Math.max(depthOf(seatDef.chair), depthOf(tbl)) + 0.6;
    facing = seatDef.sitFacing;
  }
  const back = facing === 'ne' || facing === 'nw';
  const flip = facing === 'sw' || facing === 'nw';
  const p = toPct(x, y);

  return (
    <div
      className={`iso-entity guest guest-${c.state} ${walking ? 'guest-walking' : ''}`}
      style={{
        left: `${p.left}%`, top: `${p.top}%`,
        width: `${(46 / VIEW.w) * 100}%`,
        zIndex: Math.round(depth * 10) + 2,
      }}
      onClick={() => c.state === 'seated' && onSelect(c.uid)}
      role={c.state === 'seated' ? 'button' : undefined}
      aria-label={c.state === 'seated' ? `Serve ${def.name}: ${recipe.name}` : def.name}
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

      {/* order card + patience while seated */}
      {c.state === 'seated' && (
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
      <div className={`guest-body ${flip ? 'flip' : ''}`}>
        <CharacterSprite
          skin={def.skin} hair={def.hair} shirt={def.shirt} size={92}
          pose={walking ? 'walk' : 'sit'} back={back}
        />
      </div>
    </div>
  );
}

const INGRE = {
  beans: '🫘', milk: '🥛', matcha: '🍵', chocolate: '🍫', strawberry: '🍓',
  sugar: '🍯', flour: '🌾', butter: '🧈', lemon: '🍋', blueberry: '🫐',
} as const;
