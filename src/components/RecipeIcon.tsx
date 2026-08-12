import { RECIPE_MAP } from '../data/recipes';

/** Small hand-painted icon for a recipe, matching the illustrated style.
 *  Replaces flat emoji so drinks/foods read as one cohesive set. */
export default function RecipeIcon({ id, size = 28 }: { id: string; size?: number }) {
  const r = RECIPE_MAP[id];
  if (!r) return <span style={{ fontSize: size * 0.8 }}>🍵</span>;
  return r.category === 'food'
    ? <FoodIcon id={id} tint={r.tint} size={size} />
    : <DrinkIcon id={id} tint={r.tint} size={size} />;
}

function shade(hex: string, amt: number): string {
  const n = hex.replace('#', '');
  const c = (i: number) => Math.max(0, Math.min(255, parseInt(n.slice(i, i + 2), 16) + amt));
  return `#${c(0).toString(16).padStart(2, '0')}${c(2).toString(16).padStart(2, '0')}${c(4).toString(16).padStart(2, '0')}`;
}

// ---- Drinks: a colored mug, distinguished by a small garnish ----
function DrinkIcon({ id, tint, size }: { id: string; tint: string; size: number }) {
  const body = tint;
  const dark = shade(tint, -26);
  const light = shade(tint, 24);
  const rim = shade(tint, 40);
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" style={{ display: 'block' }}>
      <ellipse cx="16" cy="29" rx="9" ry="1.8" fill="rgba(122,79,45,0.20)" />
      {/* handle */}
      <path d="M23 15 a4.5 4.5 0 0 1 0 8" fill="none" stroke={rim} strokeWidth="3.4" strokeLinecap="round" />
      <path d="M23 15 a4.5 4.5 0 0 1 0 8" fill="none" stroke={dark} strokeWidth="1.4" strokeLinecap="round" opacity="0.5" />
      {/* body */}
      <path d="M8 12 h15 l-1.4 12.5 a3.6 3.6 0 0 1 -3.6 3.2 h-4.9 a3.6 3.6 0 0 1 -3.6 -3.2 Z" fill={body} />
      <path d="M23 12 l-1.4 12.5 a3.6 3.6 0 0 1 -3.6 3.2 h-2 c2.4 -3.6 3.2 -9 3.4 -15.7 Z" fill={dark} opacity="0.35" />
      {/* liquid surface */}
      <ellipse cx="15.5" cy="12.2" rx="7.6" ry="2.5" fill={light} />
      <ellipse cx="15.5" cy="12" rx="7.6" ry="2.5" fill="none" stroke={rim} strokeWidth="1" opacity="0.6" />
      <Garnish id={id} />
    </svg>
  );
}

function Garnish({ id }: { id: string }) {
  switch (id) {
    case 'coffee':
    case 'latte':
      return <path d="M12 12 q3.5 -2 7 0" stroke="#fffdf6" strokeWidth="1.4" fill="none" strokeLinecap="round" opacity="0.85" />;
    case 'matcha':
      return (
        <g>
          <ellipse cx="15.5" cy="12" rx="3.4" ry="1.3" fill="#8aa87a" />
          <path d="M18 10.5 q2 -1 3 -2.6 q-2 0.4 -3 2" fill="#7e9a6e" />
        </g>
      );
    case 'cocoa':
      return (
        <g>
          <rect x="12.5" y="10.6" width="2.6" height="2.6" rx="0.8" fill="#fffdf6" />
          <rect x="16" y="10.9" width="2.4" height="2.4" rx="0.8" fill="#fdf7ea" />
        </g>
      );
    case 'milk_tea':
      return <line x1="18" y1="6" x2="14.5" y2="13" stroke="#e7b4ad" strokeWidth="1.8" strokeLinecap="round" />;
    case 'strawberry_latte':
      return (
        <g>
          <circle cx="16" cy="11.4" r="2" fill="#d98f88" />
          <path d="M15 9.6 q1 -1 2 0" stroke="#7e9a6e" strokeWidth="1.2" fill="none" strokeLinecap="round" />
        </g>
      );
    default:
      return null;
  }
}

// ---- Foods: a small plate + the item ----
function FoodIcon({ id, tint, size }: { id: string; tint: string; size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" style={{ display: 'block' }}>
      <ellipse cx="16" cy="24" rx="12" ry="3.4" fill="#fffdf6" />
      <ellipse cx="16" cy="24.4" rx="12" ry="3.4" fill="none" stroke="#e6d4b4" strokeWidth="1.2" />
      <FoodItem id={id} tint={tint} />
    </svg>
  );
}

function FoodItem({ id, tint }: { id: string; tint: string }) {
  const dark = shade(tint, -26);
  switch (id) {
    case 'croissant':
      return (
        <g>
          <ellipse cx="10" cy="19" rx="4" ry="3" fill="#f0c3a0" transform="rotate(-25 10 19)" />
          <ellipse cx="22" cy="19" rx="4" ry="3" fill="#f0c3a0" transform="rotate(25 22 19)" />
          <ellipse cx="16" cy="17.5" rx="6.5" ry="4.4" fill="#e8b787" />
          <path d="M12.5 14 q0.8 3 0 6 M19.5 14 q-0.8 3 0 6" stroke="#c98b5e" strokeWidth="1" fill="none" opacity="0.55" />
        </g>
      );
    case 'cookie':
      return (
        <g>
          <circle cx="16" cy="18" r="6.5" fill="#d9a56a" />
          <circle cx="13.5" cy="16.5" r="1.1" fill="#7c5334" />
          <circle cx="18" cy="17" r="1.1" fill="#7c5334" />
          <circle cx="15.5" cy="20" r="1" fill="#7c5334" />
        </g>
      );
    case 'blueberry_muffin':
      return (
        <g>
          <path d="M10 18 h12 l-1.4 5 a2 2 0 0 1 -2 1.4 h-5.2 a2 2 0 0 1 -2 -1.4 Z" fill="#e0a94e" />
          <ellipse cx="16" cy="16" rx="7.5" ry="4.2" fill="#cbb08c" />
          <circle cx="13" cy="15" r="1.4" fill="#9fb6d6" />
          <circle cx="18" cy="15.6" r="1.4" fill="#7d95bd" />
          <circle cx="16" cy="13.6" r="1.2" fill="#9fb6d6" />
        </g>
      );
    case 'pancakes':
      return (
        <g>
          <ellipse cx="16" cy="20.5" rx="8" ry="2.6" fill="#e6b56f" />
          <ellipse cx="16" cy="17.8" rx="8" ry="2.6" fill="#eec079" />
          <ellipse cx="16" cy="15.1" rx="8" ry="2.6" fill="#e6b56f" />
          <path d="M9 15 q3 2.5 7 1.5 q4 -1 7 1" stroke="#c98f36" strokeWidth="1.4" fill="none" opacity="0.6" />
          <ellipse cx="16" cy="12.6" rx="2.4" ry="1.4" fill="#f4d9a0" />
        </g>
      );
    // cakes (strawberry / lemon): a slice tinted by the recipe
    default:
      return (
        <g>
          <path d="M9 21 L16 9 L23 21 Z" fill="#fffdf6" />
          <path d="M9 21 L16 9 L23 21 Z" fill={tint} opacity="0.35" />
          <rect x="11" y="16.5" width="10" height="2.2" fill={tint} />
          <path d="M13 15 L16 10 L19 15 Z" fill={shade(tint, 14)} />
          <circle cx="16" cy="10.5" r="1.5" fill={dark} />
        </g>
      );
  }
}
