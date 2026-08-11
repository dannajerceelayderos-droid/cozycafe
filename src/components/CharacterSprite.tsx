import type { Personality } from '../game/types';

interface Props {
  skin: string;
  hair: string;
  shirt: string;
  personality?: Personality;
  size?: number;
  talking?: boolean;
  /** 'sit' (default) hides legs behind furniture; 'walk' shows little legs */
  pose?: 'sit' | 'walk';
  /** facing away from the camera (ne/nw headings) */
  back?: boolean;
}

/** A soft, hand-painted-feeling café guest. */
export default function CharacterSprite({ skin, hair, shirt, size = 96, pose = 'sit', back = false }: Props) {
  const darker = shade(shirt, -18);
  const hairDark = shade(hair, -22);
  const cheek = '#e79a92';
  const walking = pose === 'walk';
  return (
    <svg width={size} height={size * 1.15} viewBox="0 0 100 115" className="char-sprite">
      <defs>
        <radialGradient id={`sk-${skin}`} cx="50%" cy="40%" r="70%">
          <stop offset="0%" stopColor={shade(skin, 8)} />
          <stop offset="100%" stopColor={skin} />
        </radialGradient>
      </defs>
      {/* legs peek out under the shirt while walking */}
      {walking && (
        <g className="char-legs">
          <rect x="38" y="100" width="9" height="14" rx="4" fill={shade(shirt, -36)} />
          <rect x="53" y="100" width="9" height="14" rx="4" fill={shade(shirt, -36)} />
          <ellipse cx="42.5" cy="112" rx="6" ry="3.4" fill="#8a5a3a" />
          <ellipse cx="57.5" cy="112" rx="6" ry="3.4" fill="#8a5a3a" />
        </g>
      )}
      <g transform={walking ? 'translate(0 -8)' : undefined}>
        {/* body / shirt */}
        <path
          d="M20 115 C18 84 30 70 50 70 C70 70 82 84 80 115 Z"
          fill={shirt}
        />
        <path d="M50 70 C70 70 82 84 80 115 L64 115 C66 92 60 78 50 74 Z" fill={darker} opacity="0.45" />
        {/* neck */}
        <rect x="43" y="58" width="14" height="14" rx="6" fill={shade(skin, -6)} />
        {/* head */}
        <ellipse cx="50" cy="42" rx="23" ry="24" fill={`url(#sk-${skin})`} />
        {back ? (
          <>
            {/* full back-of-head hair cap */}
            <path d="M26 46 C22 18 40 11 50 11 C60 11 78 18 74 46 C74 52 64 56 50 56 C36 56 26 52 26 46Z" fill={hair} />
            <path d="M30 46 C28 26 40 18 50 18 C60 18 72 26 70 46" fill={hairDark} opacity="0.4" />
          </>
        ) : (
          <>
            {/* ears */}
            <circle cx="27" cy="44" r="4.5" fill={skin} />
            <circle cx="73" cy="44" r="4.5" fill={skin} />
            {/* hair back */}
            <path d="M26 44 C22 20 40 12 50 12 C60 12 78 20 74 44 C74 30 64 24 50 24 C36 24 26 30 26 44Z" fill={hair} />
            {/* hair top */}
            <path d="M27 40 C24 18 42 14 50 14 C58 14 76 18 73 40 C68 27 60 25 50 25 C40 25 32 27 27 40Z" fill={hairDark} opacity="0.55" />
            {/* cheeks */}
            <circle cx="37" cy="48" r="4.6" fill={cheek} opacity="0.5" />
            <circle cx="63" cy="48" r="4.6" fill={cheek} opacity="0.5" />
            {/* eyes */}
            <g className="char-eyes">
              <circle cx="41" cy="43" r="2.7" fill="#4a382b" />
              <circle cx="59" cy="43" r="2.7" fill="#4a382b" />
              <circle cx="41.9" cy="42" r="0.9" fill="#fff" />
              <circle cx="59.9" cy="42" r="0.9" fill="#fff" />
            </g>
            {/* smile */}
            <path d="M45 52 Q50 56 55 52" stroke="#a5674f" strokeWidth="2" fill="none" strokeLinecap="round" />
          </>
        )}
      </g>
    </svg>
  );
}

function shade(hex: string, amt: number): string {
  const n = hex.replace('#', '');
  const r = clampByte(parseInt(n.slice(0, 2), 16) + amt);
  const g = clampByte(parseInt(n.slice(2, 4), 16) + amt);
  const b = clampByte(parseInt(n.slice(4, 6), 16) + amt);
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}
function clampByte(v: number) { return Math.max(0, Math.min(255, Math.round(v))); }
