import { useGame, levelForRenown, unlockedRecipeIds } from '../state/gameStore';
import { RECIPES } from '../data/recipes';
import {
  INGREDIENT_INFO, INGREDIENT_ORDER, UPGRADES, THEMES, DECORATIONS,
  ACHIEVEMENTS, LEVELS,
} from '../data/misc';
import { EMPLOYEES } from '../data/employees';
import RecipeIcon from './RecipeIcon';
import type { Ingredient } from '../game/types';

// ============================================================
// RECIPE BOOK
// ============================================================
export function RecipesPanel() {
  const renown = useGame((s) => s.renown);
  const level = levelForRenown(renown);
  const unlocked = new Set(unlockedRecipeIds(level));
  const count = unlocked.size;

  return (
    <PanelShell title="My Recipes" subtitle="a little café notebook" icon="📖">
      <div className="recipe-count">{count} / {RECIPES.length} discovered</div>
      <div className="recipe-grid">
        {RECIPES.map((r) => {
          const open = unlocked.has(r.id);
          return (
            <div key={r.id} className={`recipe-card grain ${open ? '' : 'locked'}`} style={{ ['--tint' as any]: r.tint }}>
              <div className="recipe-emoji">{open ? <RecipeIcon id={r.id} size={34} /> : '🔒'}</div>
              <div className="recipe-info">
                <strong>{open ? r.name : '???'}</strong>
                <small>{open ? `${r.category === 'drink' ? '☕ Drink' : '🍰 Food'} · ${r.price} coins` : `Unlocks at Level ${r.unlockLevel}`}</small>
              </div>
              {open && (
                <div className="recipe-steps">
                  {r.steps.map((s, i) => (
                    <span key={i} className="rstep">{s.label}{i < r.steps.length - 1 ? ' →' : ''}</span>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </PanelShell>
  );
}

// ============================================================
// SHOP
// ============================================================
export function ShopPanel() {
  const coins = useGame((s) => s.coins);
  const upgrades = useGame((s) => s.upgrades);
  const cat = useGame((s) => s.cat);
  const employees = useGame((s) => s.employees);
  const buyUpgrade = useGame((s) => s.buyUpgrade);
  const buyIngredient = useGame((s) => s.buyIngredient);
  const adoptCat = useGame((s) => s.adoptCat);
  const hireEmployee = useGame((s) => s.hireEmployee);

  return (
    <PanelShell title="Shop" subtitle="little upgrades & supplies" icon="🛍️">
      <h4 className="sec-title">✨ Equipment</h4>
      <div className="shop-grid">
        {UPGRADES.map((u) => {
          const cur = upgrades[u.id] ?? 0;
          const maxed = cur >= u.levels.length - 1;
          const next = maxed ? null : u.levels[cur + 1];
          return (
            <div key={u.id} className="shop-card grain">
              <div className="shop-emoji">{u.emoji}</div>
              <div className="shop-main">
                <strong>{u.name}</strong>
                <small>{u.desc}</small>
                <div className="up-level">
                  {u.levels.map((_, i) => (
                    <span key={i} className={`up-pip ${i <= cur ? 'on' : ''}`} />
                  ))}
                  <em>{u.levels[cur].label}</em>
                </div>
              </div>
              <button
                className="btn sage buy-btn"
                disabled={maxed || coins < (next?.cost ?? 0)}
                onClick={() => buyUpgrade(u.id)}
              >
                {maxed ? 'Maxed' : <>☕ {next!.cost}</>}
              </button>
            </div>
          );
        })}
      </div>

      <h4 className="sec-title">🧑‍🍳 Staff <em className="hint-inline">(they auto-serve waiting guests)</em></h4>
      <div className="shop-grid">
        {EMPLOYEES.map((e) => {
          const hired = employees.includes(e.id);
          return (
            <div key={e.id} className="shop-card grain">
              <div className="shop-emoji">🧑‍🍳</div>
              <div className="shop-main">
                <strong>{e.name} <span className="emp-role">· {e.role}</span></strong>
                <small>{e.blurb}</small>
              </div>
              <button className="btn primary buy-btn" disabled={hired || coins < e.cost} onClick={() => hireEmployee(e.id)}>
                {hired ? 'Hired ♥' : <>☕ {e.cost}</>}
              </button>
            </div>
          );
        })}
      </div>

      <h4 className="sec-title">🐱 Café Cat</h4>
      <div className="shop-card grain">
        <div className="shop-emoji">🐱</div>
        <div className="shop-main">
          <strong>Adopt a Café Cat</strong>
          <small>A cozy little mascot. +5% tips, calmer guests, warm vibes.</small>
        </div>
        <button className="btn primary buy-btn" disabled={cat || coins < 250} onClick={adoptCat}>
          {cat ? 'Adopted ♥' : <>☕ 250</>}
        </button>
      </div>

      <h4 className="sec-title">🧺 Restock Pantry</h4>
      <div className="restock-grid">
        {INGREDIENT_ORDER.map((id) => (
          <button key={id} className="restock-card grain" onClick={() => buyIngredient(id as Ingredient, 5)} disabled={coins < INGREDIENT_INFO[id].cost * 5}>
            <span className="ri-emoji">{INGREDIENT_INFO[id].emoji}</span>
            <span className="ri-name">{INGREDIENT_INFO[id].name}</span>
            <span className="ri-cost">+5 · ☕{INGREDIENT_INFO[id].cost * 5}</span>
          </button>
        ))}
      </div>
    </PanelShell>
  );
}

// ============================================================
// INVENTORY
// ============================================================
export function InventoryPanel() {
  const ingredients = useGame((s) => s.ingredients);
  const setTab = useGame((s) => s.setTab);
  return (
    <PanelShell title="Pantry" subtitle="what’s in the cupboard" icon="🎒">
      <div className="pantry-grid">
        {INGREDIENT_ORDER.map((id) => {
          const n = ingredients[id];
          const low = n <= 3;
          return (
            <div key={id} className={`pantry-card grain ${low ? 'low' : ''}`}>
              <span className="pantry-emoji">{INGREDIENT_INFO[id].emoji}</span>
              <span className="pantry-name">{INGREDIENT_INFO[id].name}</span>
              <span className={`pantry-count ${low ? 'low' : ''}`}>{n}</span>
              {low && <span className="pantry-low-tag">low!</span>}
            </div>
          );
        })}
      </div>
      <button className="btn primary center-btn" onClick={() => setTab('shop')}>🛍️ Restock in Shop</button>
    </PanelShell>
  );
}

// ============================================================
// CUSTOMIZE
// ============================================================
export function CustomizePanel() {
  const coins = useGame((s) => s.coins);
  const theme = useGame((s) => s.theme);
  const decorations = useGame((s) => s.decorations);
  const buyTheme = useGame((s) => s.buyTheme);
  const buyDecoration = useGame((s) => s.buyDecoration);

  return (
    <PanelShell title="Decorate" subtitle="make it your dream café" icon="✨">
      <h4 className="sec-title">🎨 Wall & Floor</h4>
      <div className="theme-grid">
        {THEMES.map((t) => {
          const active = theme === t.id;
          const owned = active || t.cost === 0;
          return (
            <button
              key={t.id}
              className={`theme-card grain ${active ? 'active' : ''}`}
              onClick={() => buyTheme(t.id)}
              disabled={!active && !owned && coins < t.cost}
            >
              <div className="theme-swatch">
                <span style={{ background: t.wall }} />
                <span style={{ background: t.floor }} />
                <span style={{ background: t.accent }} />
              </div>
              <strong>{t.name}</strong>
              <small>{active ? 'Applied ✓' : t.cost === 0 ? 'Free' : `☕ ${t.cost}`}</small>
            </button>
          );
        })}
      </div>

      <h4 className="sec-title">🪴 Decorations <em className="hint-inline">(tap owned to show/hide)</em></h4>
      <div className="decor-grid">
        {DECORATIONS.map((d) => {
          const owned = decorations.includes(d.id);
          return (
            <button
              key={d.id}
              className={`decor-card grain ${owned ? 'owned' : ''}`}
              onClick={() => buyDecoration(d.id)}
              disabled={!owned && coins < d.cost}
            >
              <span className="decor-emoji">{d.emoji}</span>
              <strong>{d.name}</strong>
              <small>{owned ? 'placed ✓' : `☕ ${d.cost}`}</small>
            </button>
          );
        })}
      </div>
    </PanelShell>
  );
}

// ============================================================
// PROGRESS
// ============================================================
export function ProgressPanel() {
  const renown = useGame((s) => s.renown);
  const repScore = useGame((s) => s.repScore);
  const totalServed = useGame((s) => s.totalServed);
  const totalHappy = useGame((s) => s.totalHappy);
  const totalEarned = useGame((s) => s.totalEarned);
  const achievements = useGame((s) => s.achievements);
  const level = levelForRenown(renown);
  const have = new Set(achievements);

  const nextLevel = LEVELS.find((l) => l.level === level + 1);
  const cur = LEVELS.find((l) => l.level === level)!;
  const lvlProgress = nextLevel
    ? Math.min(1, (renown - cur.repNeeded) / (nextLevel.repNeeded - cur.repNeeded))
    : 1;

  const fullStars = Math.round(repScore);

  return (
    <PanelShell title="Progress" subtitle="how the café is blooming" icon="📊">
      <div className="rep-card panel grain">
        <div className="rep-stars-big">{'★'.repeat(fullStars)}<span className="rep-empty">{'★'.repeat(5 - fullStars)}</span></div>
        <div className="rep-score">{repScore.toFixed(1)} <span>/ 5.0</span></div>
        <div className="rep-stats">
          <div><strong>{totalServed}</strong><small>served</small></div>
          <div><strong>{totalHappy}</strong><small>happy</small></div>
          <div><strong>{totalEarned.toLocaleString()}</strong><small>coins earned</small></div>
        </div>
      </div>

      <h4 className="sec-title">🌱 Café Journey</h4>
      <div className="level-ladder">
        {LEVELS.map((l) => (
          <div key={l.level} className={`ladder-row ${l.level === level ? 'current' : ''} ${l.level < level ? 'passed' : ''}`}>
            <span className="ladder-dot">{l.level < level ? '✓' : l.level === level ? '☕' : l.level}</span>
            <span className="ladder-name">{l.name}</span>
            {l.level === level && nextLevel && (
              <span className="ladder-prog"><span style={{ width: `${lvlProgress * 100}%` }} /></span>
            )}
          </div>
        ))}
      </div>
      {nextLevel && (
        <p className="next-hint">{nextLevel.repNeeded - renown} more happy guests → <strong>{nextLevel.name}</strong></p>
      )}

      <h4 className="sec-title">🏆 Achievements ({have.size}/{ACHIEVEMENTS.length})</h4>
      <div className="ach-grid">
        {ACHIEVEMENTS.map((a) => {
          const got = have.has(a.id);
          return (
            <div key={a.id} className={`ach-card grain ${got ? 'got' : ''}`}>
              <span className="ach-emoji">{got ? a.emoji : '🔒'}</span>
              <strong>{a.name}</strong>
              <small>{a.desc}</small>
            </div>
          );
        })}
      </div>
    </PanelShell>
  );
}

// ============================================================
// Shared shell
// ============================================================
function PanelShell({ title, subtitle, icon, children }: {
  title: string; subtitle: string; icon: string; children: React.ReactNode;
}) {
  const setTab = useGame((s) => s.setTab);
  return (
    <div className="content-panel">
      <div className="cp-header">
        <div className="cp-title">
          <span className="cp-icon">{icon}</span>
          <div><h2>{title}</h2><small>{subtitle}</small></div>
        </div>
        <button className="cp-back btn ghost" onClick={() => setTab('cafe')}>← Café</button>
      </div>
      <div className="cp-scroll">{children}</div>
    </div>
  );
}
