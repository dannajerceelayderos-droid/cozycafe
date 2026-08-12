import type { ReactNode } from 'react';
import { useGame, seatsForLevel, levelForRenown } from '../state/gameStore';
import {
  CAT_SPOTS, COUNTER_TILES, DECOR_TILES, SEATS, TABLES, TILE_HALF_H,
  VIEW, depthOf, tileCenter, toPct, type Tile,
} from '../game/iso';
import CafeCustomer from './CafeCustomer';
import CatSprite from './CatSprite';
import CharacterSprite from './CharacterSprite';
import { EMPLOYEE_MAP } from '../data/employees';
import { useCatWander } from '../hooks/useCatWander';

const BUNT_COLORS = ['#e7b4ad', '#a7bd97', '#f4d9a0', '#b9d1da', '#f0c3a0', '#c4ddc9'];
// where hired staff stand, behind the counter (i=0 row)
const STAFF_TILES: Tile[] = [{ i: 0, j: 3 }, { i: 0, j: 1 }, { i: 0, j: 4 }, { i: 0, j: 2 }];
const PLANK_OPACITY = [0.13, 0.08, 0.12, 0.09, 0.14, 0.08, 0.11];

/** Anchor an entity's bottom-center at a scene point; z from depth (i+j). */
function Entity({ x, y, depth, w, zOff = 0, className, children }: {
  x: number; y: number; depth: number; w: number; zOff?: number;
  className?: string; children: ReactNode;
}) {
  const p = toPct(x, y);
  return (
    <div
      className={`iso-entity ${className ?? ''}`}
      style={{
        left: `${p.left}%`, top: `${p.top}%`,
        width: `${(w / VIEW.w) * 100}%`,
        zIndex: Math.round(depth * 10) + zOff,
      }}
    >
      {children}
    </div>
  );
}

/** Entity anchored at a tile's bottom vertex; `dy` lifts it (e.g. onto the countertop). */
function TileEntity({ tile, w, zOff, dy = 0, className, children }: {
  tile: Tile; w: number; zOff?: number; dy?: number; className?: string; children: ReactNode;
}) {
  const c = tileCenter(tile);
  return (
    <Entity x={c.x} y={c.y + TILE_HALF_H + dy} depth={depthOf(tile)} w={w} zOff={zOff} className={className}>
      {children}
    </Entity>
  );
}

export default function IsoCafeScene() {
  const customers = useGame((s) => s.customers);
  const renown = useGame((s) => s.renown);
  const cat = useGame((s) => s.cat);
  const decorations = useGame((s) => s.decorations);
  const employees = useGame((s) => s.employees);
  const weather = useGame((s) => s.weather);
  const dayTime = useGame((s) => s.dayTime);
  const doorOpenUntil = useGame((s) => s.doorOpenUntil);
  const floatCoins = useGame((s) => s.floatCoins);
  const select = useGame((s) => s.selectCustomer);
  const reduced = useGame((s) => s.settings.reducedMotion);

  const seats = seatsForLevel(levelForRenown(renown));
  const doorOpen = dayTime < doorOpenUntil;
  const dark = weather === 'evening';
  const wet = weather === 'rainy';
  const catW = useCatWander(cat, seats, decorations, reduced);

  return (
    <div className={`cafe-scene iso weather-${weather}`}>
      <div className="iso-room">
        <RoomShell weather={weather} doorOpen={doorOpen} decorations={decorations} reduced={reduced} />

        {/* counter — one segment per tile so walkers behind it occlude correctly */}
        {COUNTER_TILES.map((t, k) => (
          <TileEntity key={k} tile={t} w={60} zOff={5}>
            <CounterSeg />
          </TileEntity>
        ))}
        {/* props on the counter (lifted onto the countertop) */}
        <TileEntity tile={COUNTER_TILES[0]} w={42} zOff={8} dy={-27}><Machine reduced={reduced} /></TileEntity>
        <TileEntity tile={COUNTER_TILES[2]} w={54} zOff={8} dy={-12}><PastryCase /></TileEntity>
        {decorations.includes('flowers') && (
          <TileEntity tile={COUNTER_TILES[1]} w={20} zOff={8} dy={-27}><Vase /></TileEntity>
        )}
        {decorations.includes('cakestand') && (
          <TileEntity tile={COUNTER_TILES[3]} w={30} zOff={8} dy={-16}><CakeStand /></TileEntity>
        )}

        {/* hired staff working behind the counter */}
        {employees.map((id, k) => {
          const emp = EMPLOYEE_MAP[id];
          if (!emp || k >= STAFF_TILES.length) return null;
          return (
            <TileEntity key={id} tile={STAFF_TILES[k]} w={44} zOff={2} dy={-8} className="staff">
              <CharacterSprite skin={emp.skin} hair={emp.hair} shirt={emp.apron} size={92} />
            </TileEntity>
          );
        })}

        {/* tables & unlocked chairs */}
        {TABLES.map((t, k) => (
          <TileEntity key={k} tile={t} w={62} zOff={5}><Table /></TileEntity>
        ))}
        {SEATS.slice(0, seats).map((s, k) => (
          <TileEntity key={k} tile={s.chair} w={36} zOff={1}>
            <Chair tone={k % 2 ? 'var(--pink)' : 'var(--sage)'} />
          </TileEntity>
        ))}

        {/* props on the tables */}
        {decorations.includes('candle') && (
          <TileEntity tile={TABLES[0]} w={14} zOff={9} dy={-22}><Candle /></TileEntity>
        )}
        {decorations.includes('tipjar') && (
          <TileEntity tile={TABLES[1]} w={16} zOff={9} dy={-22}><TipJar /></TileEntity>
        )}
        {decorations.includes('teapot') && (
          <TileEntity tile={TABLES[2]} w={20} zOff={9} dy={-22}><Teapot /></TileEntity>
        )}

        {/* floor plant decoration */}
        {decorations.includes('plant') && (
          <TileEntity tile={DECOR_TILES.plant} w={58} zOff={5}><Plant /></TileEntity>
        )}
        {decorations.includes('floorplant') && (
          <TileEntity tile={DECOR_TILES.floorplant} w={50} zOff={5}><FloorPlant /></TileEntity>
        )}
        {decorations.includes('barrel') && (
          <TileEntity tile={DECOR_TILES.barrel} w={42} zOff={5}><Barrel /></TileEntity>
        )}
        {decorations.includes('coatrack') && (
          <TileEntity tile={DECOR_TILES.coatrack} w={34} zOff={5}><CoatRack /></TileEntity>
        )}
        {decorations.includes('crates') && (
          <TileEntity tile={DECOR_TILES.crates} w={44} zOff={5}><Crates /></TileEntity>
        )}
        {decorations.includes('aframe') && (
          <TileEntity tile={DECOR_TILES.aframe} w={40} zOff={5}><AFrame /></TileEntity>
        )}

        {/* the café cat */}
        {cat && catW && (
          <Entity x={catW.x} y={catW.y + 8} depth={catW.depth} w={44} zOff={3}
            className={catW.napping ? 'cat-nap' : catW.flip ? 'flip' : ''}>
            {catW.napping && <span className="cat-zzz">z z</span>}
            <CatSprite size={44} />
          </Entity>
        )}

        {/* guests */}
        {customers.map((c) => <CafeCustomer key={c.uid} c={c} onSelect={select} />)}

        {/* floating coin rewards */}
        {floatCoins.map((f) => {
          const c = tileCenter(SEATS[f.seat].chair);
          const p = toPct(c.x, c.y - 30);
          return (
            <div key={f.id} className="float-coin" style={{ left: `${p.left}%`, top: `${p.top}%` }}>
              +{f.amount} ☕
            </div>
          );
        })}

        {/* weather tint wash */}
        {(dark || wet || weather === 'cloudy' || weather === 'festival') && (
          <div className={`iso-tint ${weather}`} aria-hidden />
        )}

        {customers.length === 0 && (
          <div className="empty-hint">
            <span>The café is quiet…</span>
            <small>guests will wander in soon ☕</small>
          </div>
        )}
      </div>
    </div>
  );
}

// ------------------------------------------------------------
// Room shell — walls, floor, window, door, lamps, wall decor
// ------------------------------------------------------------
function RoomShell({ weather, doorOpen, decorations, reduced }: {
  weather: string; doorOpen: boolean; decorations: string[]; reduced: boolean;
}) {
  const dark = weather === 'evening';
  const wet = weather === 'rainy';
  const sky: [string, string, string] =
    weather === 'evening' ? ['#8f7fa8', '#d99277', '#f4d9a0']
    : weather === 'rainy' ? ['#b9c7cf', '#cdd6d3', '#d9d9c9']
    : weather === 'cloudy' ? ['#d8dfe2', '#e6ebe4', '#efe9d6']
    : weather === 'festival' ? ['#cfe4ea', '#f0dfe4', '#f7e6cf']
    : ['#cfe4ea', '#eaf2e6', '#f4e9cf'];

  return (
    <svg className="iso-shell" viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`} aria-hidden>
      <defs>
        <linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={sky[0]} />
          <stop offset="55%" stopColor={sky[1]} />
          <stop offset="100%" stopColor={sky[2]} />
        </linearGradient>
        <linearGradient id="beamG" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stopColor="#fff4cd" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#fff4cd" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="doorWoodG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#cf9a6b" />
          <stop offset="100%" stopColor="#a86f45" />
        </linearGradient>
        <linearGradient id="wallNW" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="color-mix(in srgb, var(--cafe-wall) 88%, #7c5334)" />
          <stop offset="100%" stopColor="var(--cafe-wall)" />
        </linearGradient>
        <linearGradient id="wallNE" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="color-mix(in srgb, var(--cafe-wall) 94%, #fff)" />
          <stop offset="100%" stopColor="color-mix(in srgb, var(--cafe-wall) 90%, #c98b5e)" />
        </linearGradient>
        <linearGradient id="floorG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="color-mix(in srgb, var(--cafe-floor) 92%, #fff)" />
          <stop offset="100%" stopColor="color-mix(in srgb, var(--cafe-floor) 80%, #7c5334)" />
        </linearGradient>
        <clipPath id="glassClip">
          <polygon points="-46,-57 -116,-22 -116,32 -46,-3" />
        </clipPath>
        <clipPath id="doorClip">
          <polygon points="129,-16 183,11 183,91 129,65" />
        </clipPath>
      </defs>

      {/* walls */}
      <polygon points="0,0 -208,104 -208,12 0,-92" fill="url(#wallNW)" />
      <polygon points="0,0 208,104 208,12 0,-92" fill="url(#wallNE)" />
      <line x1="0" y1="-92" x2="-208" y2="12" stroke="#fffdf6" strokeWidth="2.5" opacity="0.35" />
      <line x1="0" y1="-92" x2="208" y2="12" stroke="#fffdf6" strokeWidth="2.5" opacity="0.45" />
      {/* baseboards */}
      <polygon points="0,0 -208,104 -208,98 0,-6" fill="#5b4636" opacity="0.22" />
      <polygon points="0,0 208,104 208,98 0,-6" fill="#5b4636" opacity="0.18" />

      {/* floor + skirt */}
      <polygon points="0,0 208,104 0,208 -208,104" fill="url(#floorG)" />
      <polygon points="208,104 0,208 -208,104 -208,114 0,218 208,114" fill="#7c5334" opacity="0.5" />
      {/* plank seams, hand-varied */}
      {PLANK_OPACITY.map((o, k) => {
        const n = k + 1;
        return (
          <line key={k} x1={-26 * n} y1={13 * n} x2={208 - 26 * n} y2={104 + 13 * n}
            stroke="#7c5334" strokeWidth="1.2" opacity={o} />
        );
      })}
      {[[64, 71], [12, 123], [-70, 110], [120, 110], [-20, 170]].map(([x, y], k) => (
        <line key={k} x1={x} y1={y} x2={x - 9} y2={y + 4.5} stroke="#7c5334" strokeWidth="1.2" opacity="0.1" />
      ))}

      {/* rug decoration lies flat on the floor */}
      {decorations.includes('rug') && (
        <g opacity="0.6">
          <polygon points="0,64 80,104 0,144 -80,104" fill="color-mix(in srgb, var(--cafe-accent) 45%, #fff)" />
          <polygon points="0,74 60,104 0,134 -60,104" fill="none"
            stroke="rgba(255,255,255,0.5)" strokeWidth="3" strokeDasharray="7 5" />
        </g>
      )}

      {/* window on the NW wall */}
      <polygon points="-42,-63 -121,-24 -121,38 -42,-1" fill="#fffdf6" stroke="var(--wood-deep)"
        strokeWidth="2" strokeLinejoin="round" />
      <g clipPath="url(#glassClip)">
        <rect x="-120" y="-60" width="80" height="96" fill="url(#skyG)" />
        {!dark && !wet && (
          <g className="win-sun">
            <circle cx="-58" cy="-40" r="14" fill="#fbe3a0" opacity="0.35" />
            <circle cx="-58" cy="-40" r="8.5" fill="#fff6d8" />
          </g>
        )}
        {dark && (
          <g>
            <circle cx="-58" cy="-42" r="7" fill="#fff6d8" opacity="0.9" />
            <circle cx="-54.5" cy="-44" r="6" fill={sky[0]} />
            <circle cx="-74" cy="-30" r="1.2" fill="#fff6d8" />
            <circle cx="-98" cy="-40" r="1" fill="#fff6d8" opacity="0.8" />
          </g>
        )}
        {weather === 'cloudy' && (
          <g fill="#f2f4ef" opacity="0.9">
            <ellipse cx="-62" cy="-34" rx="15" ry="6" />
            <ellipse cx="-92" cy="-20" rx="18" ry="7" />
          </g>
        )}
        <ellipse cx="-98" cy="28" rx="42" ry="15" fill={dark ? '#7d9169' : '#b6cf9a'} />
        <ellipse cx="-66" cy="33" rx="38" ry="13" fill={dark ? '#6e825c' : '#a3c184'} />
        {weather === 'festival' && (
          <g fill="#e7b4ad">
            {[[-100, 20], [-84, 26], [-70, 24], [-58, 30], [-92, 30], [-76, 33]].map(([x, y], k) => (
              <circle key={k} cx={x} cy={y} r="1.8" />
            ))}
          </g>
        )}
        {wet && (
          <g className={reduced ? '' : 'win-rain'} stroke="#eef4f4" strokeWidth="1.1" opacity="0.7" strokeLinecap="round">
            {[-112, -104, -96, -88, -80, -72, -64, -56, -50].map((x, k) => (
              <line key={k} x1={x} y1={-54 + (k % 3) * 26} x2={x + 3} y2={-44 + (k % 3) * 26} />
            ))}
          </g>
        )}
      </g>
      {/* mullions + sill */}
      <line x1="-81" y1="-40" x2="-81" y2="15" stroke="#fffdf6" strokeWidth="3" />
      <line x1="-49" y1="-29" x2="-113" y2="3" stroke="#fffdf6" strokeWidth="3" />
      <polygon points="-46,-3 -116,32 -116,38 -46,3" fill="#f4e9cf" stroke="var(--wood-deep)" strokeWidth="1.4" />

      {/* sunlight pool + drifting motes — the room's warm heart */}
      {!wet && !dark && (
        <g>
          <polygon points="-46,-3 -116,32 -30,124 58,70" fill="url(#beamG)" style={{ filter: 'blur(5px)' }} />
          {!reduced && [[-80, 30, 0], [-50, 42, 2.4], [-18, 60, 4.8], [12, 72, 1.2], [-58, 72, 3.6], [-30, 96, 6], [22, 90, 5.2]]
            .map(([x, y, d], k) => (
              <circle key={k} className="iso-mote" cx={x} cy={y} r={1.5 + (k % 3) * 0.5}
                fill="#fff9de" style={{ animationDelay: `${d}s`, animationDuration: `${8 + (k % 4) * 2}s` }} />
            ))}
        </g>
      )}

      {/* hanging lamps + light pools */}
      <Lamp x={52} shadeY={-36} floorY={91} strong={dark} />
      <Lamp x={0} shadeY={-44} floorY={143} strong={dark} />
      {decorations.includes('lamp') && <Lamp x={-78} shadeY={-30} floorY={104} strong />}

      {/* wall decorations */}
      {decorations.includes('painting') && (
        <g>
          <polygon points="-137,4 -170,21 -170,51 -137,34" fill="#fffdf6" stroke="var(--wood-deep)" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="-141,9 -166,22 -166,46 -141,31" fill="#dcebef" />
          <ellipse cx="-154" cy="32" rx="11" ry="5" fill="#a7bd97" />
          <circle cx="-147" cy="18" r="3.4" fill="#e7b4ad" />
        </g>
      )}
      {decorations.includes('clock') && (
        <g>
          <circle cx="92" cy="-34" r="12" fill="#fffdf6" stroke="var(--wood-deep)" strokeWidth="2.5" />
          <line x1="92" y1="-34" x2="92" y2="-42" stroke="#5b4636" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="92" y1="-34" x2="98" y2="-31" stroke="#5b4636" strokeWidth="1.4" strokeLinecap="round" />
        </g>
      )}
      {decorations.includes('books') && (
        <g>
          <polygon points="56,-16 104,8 104,12 56,-12" fill="var(--wood-deep)" />
          {[0, 1, 2, 3, 4].map((k) => (
            <rect key={k} x={60 + 8 * k} y={-30 + 4 * k - (k % 2) * 3} width="6" height={16 + (k % 2) * 3}
              rx="1.5" fill={BUNT_COLORS[k]} />
          ))}
        </g>
      )}
      {decorations.includes('bunting') && (
        <g className="bunt-sway">
          {[0.14, 0.26, 0.38, 0.5, 0.62, 0.74, 0.86].map((s, k) => (
            <polygon key={k}
              points={`${208 * s - 7},${-88 + 104 * s} ${208 * s + 7},${-88 + 104 * s} ${208 * s},${-74 + 104 * s}`}
              fill={BUNT_COLORS[k % 6]} />
          ))}
          {[0.2, 0.36, 0.52, 0.68, 0.84].map((s, k) => (
            <polygon key={k}
              points={`${-208 * s - 7},${-88 + 104 * s} ${-208 * s + 7},${-88 + 104 * s} ${-208 * s},${-74 + 104 * s}`}
              fill={BUNT_COLORS[(k + 3) % 6]} />
          ))}
        </g>
      )}
      {/* jar shelf on the NE wall */}
      {decorations.includes('shelf') && (
        <g>
          <polygon points="14,-40 52,-21 52,-17 14,-36" fill="var(--wood-deep)" />
          <polygon points="14,-36 52,-17 52,-15 14,-34" fill="#5b4636" opacity="0.35" />
          <g>
            <rect x="18" y="-49" width="7" height="10" rx="2" fill="#a7bd97" />
            <rect x="18" y="-49" width="7" height="2.4" rx="1" fill="#8aa07a" />
            <rect x="30" y="-45" width="7" height="10" rx="2" fill="#e7b4ad" />
            <rect x="30" y="-45" width="7" height="2.4" rx="1" fill="#d98f88" />
            <rect x="42" y="-41" width="7" height="10" rx="2" fill="#f4d9a0" />
            <rect x="42" y="-41" width="7" height="2.4" rx="1" fill="#e0c274" />
          </g>
        </g>
      )}
      {/* dried wreath on the NW wall, right of the window */}
      {decorations.includes('wreath') && (
        <g>
          <circle cx="-24" cy="-26" r="11" fill="none" stroke="#9caf88" strokeWidth="5" />
          <circle cx="-24" cy="-26" r="11" fill="none" stroke="#7e9a6e" strokeWidth="2" opacity="0.6" strokeDasharray="3 4" />
          <circle cx="-33" cy="-24" r="2.4" fill="#e7b4ad" />
          <circle cx="-16" cy="-30" r="2.2" fill="#f4d9a0" />
          <circle cx="-20" cy="-16" r="2" fill="#d98f88" />
        </g>
      )}
      {/* round mirror on the NE wall */}
      {decorations.includes('mirror') && (
        <g>
          <ellipse cx="34" cy="-8" rx="9" ry="11" fill="var(--wood-deep)" />
          <ellipse cx="34" cy="-8" rx="6.6" ry="8.6" fill="url(#skyG)" />
          <ellipse cx="31" cy="-11" rx="2" ry="3.4" fill="#fff" opacity="0.45" />
        </g>
      )}

      {/* door on the NE wall — slides open behind its frame */}
      <polygon points="129,-16 183,11 183,91 129,65" fill="#4a382b" opacity="0.55" />
      <g clipPath="url(#doorClip)">
        <g className={`iso-door-leaf ${doorOpen ? 'open' : ''}`}>
          <polygon points="129,-16 183,11 183,91 129,65" fill="url(#doorWoodG)" />
          <polygon points="136,-2 176,18 176,44 136,24" fill="none" stroke="#8a5a3a" strokeWidth="1.6" opacity="0.5" />
          <polygon points="136,32 176,52 176,80 136,60" fill="none" stroke="#8a5a3a" strokeWidth="1.6" opacity="0.5" />
          <circle cx="156" cy="14" r="11" fill="url(#skyG)" stroke="#fffdf6" strokeWidth="3" />
          <circle cx="177" cy="52" r="2.6" fill="#f4d9a0" />
        </g>
      </g>
      <polygon points="125,-22 187,9 187,93 125,62" fill="none" stroke="#fffdf6" strokeWidth="4"
        strokeLinejoin="round" />
      <polygon points="125,-22 187,9 187,93 125,62" fill="none" stroke="var(--wood-deep)" strokeWidth="1.6"
        strokeLinejoin="round" />
      {/* open sign on the wall beside the door */}
      <g className={reduced ? '' : 'sign-sway'}>
        <line x1="112" y1="-14" x2="112" y2="-6" stroke="var(--wood-deep)" strokeWidth="1.4" />
        <rect x="100" y="-6" width="24" height="13" rx="4" fill="#fdf7ea" stroke="var(--wood-deep)" strokeWidth="1.2" />
        <text x="112" y="3.5" textAnchor="middle" fontSize="7" fontFamily="var(--font-head)" fill="#7c6754">open</text>
      </g>
    </svg>
  );
}

function Lamp({ x, shadeY, floorY, strong }: { x: number; shadeY: number; floorY: number; strong?: boolean }) {
  return (
    <g>
      <line x1={x} y1={-120} x2={x} y2={shadeY} stroke="var(--wood-deep)" strokeWidth="2" />
      <polygon
        points={`${x - 9},${shadeY} ${x + 9},${shadeY} ${x + 13},${shadeY + 13} ${x - 13},${shadeY + 13}`}
        fill="var(--cafe-accent)" />
      <ellipse cx={x} cy={shadeY + 14} rx="7" ry="4" fill="#fff2c4" className="lamp-bulb" />
      <ellipse cx={x} cy={floorY} rx="36" ry="16" fill="#ffdf9e" opacity={strong ? 0.22 : 0.1}
        style={{ filter: 'blur(4px)' }} />
    </g>
  );
}

// ------------------------------------------------------------
// Furniture pieces (billboard SVGs, painterly, no hard outlines)
// ------------------------------------------------------------
function CounterSeg() {
  return (
    <svg viewBox="0 0 60 64">
      <polygon points="30,4 56,17 30,30 4,17" fill="color-mix(in srgb, var(--cafe-accent) 75%, #fff)" />
      <polygon points="56,17 56,47 30,60 30,30" fill="color-mix(in srgb, var(--cafe-accent) 82%, #5b4636)" />
      <polygon points="4,17 4,47 30,60 30,30" fill="color-mix(in srgb, var(--cafe-accent) 62%, #5b4636)" />
      <line x1="17" y1="10.5" x2="43" y2="23.5" stroke="#fff" strokeWidth="1" opacity="0.25" />
    </svg>
  );
}

function Machine({ reduced }: { reduced: boolean }) {
  return (
    <svg viewBox="0 0 44 50">
      {!reduced && (
        <g className="machine-steam" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.5">
          <path d="M16 12 q-2.5 -4.5 0 -8" />
          <path d="M24 12 q2.5 -4.5 0 -8" />
        </g>
      )}
      <rect x="8" y="12" width="28" height="9" rx="4" fill="#b6784f" />
      <rect x="5" y="19" width="34" height="20" rx="6" fill="var(--cafe-accent)" />
      <rect x="5" y="19" width="34" height="7" rx="4" fill="#fff" opacity="0.2" />
      <circle cx="13" cy="29" r="3.4" fill="#f8efdd" />
      <circle cx="13" cy="29" r="1.4" fill="#8a5a3a" />
      <rect x="20" y="30" width="12" height="4" rx="2" fill="#7c5334" />
      <rect x="23" y="34" width="6" height="6" rx="2" fill="#5b4636" />
      <rect x="6" y="39" width="32" height="5" rx="2.5" fill="#8a5a3a" />
    </svg>
  );
}

/** tiny painterly pastries, drawn around a (0,0) base point */
function MiniCroissant() {
  return (
    <g>
      <ellipse cx="-4.5" cy="-1.6" rx="2.8" ry="2.1" fill="#f0c3a0" transform="rotate(-28 -4.5 -1.6)" />
      <ellipse cx="4.5" cy="-1.6" rx="2.8" ry="2.1" fill="#f0c3a0" transform="rotate(28 4.5 -1.6)" />
      <ellipse cx="0" cy="-2.6" rx="4.8" ry="3.1" fill="#e8b787" />
      <path d="M-2.4 -4.6 q0.6 2 0 4 M2.4 -4.6 q-0.6 2 0 4" stroke="#c98b5e" strokeWidth="0.8" fill="none" opacity="0.55" />
    </g>
  );
}
function MiniCake() {
  return (
    <g>
      <polygon points="-4.8,-4.4 4.8,-4.4 4.8,0 -4.8,0" fill="#fffdf6" />
      <rect x="-4.8" y="-2.8" width="9.6" height="1.6" fill="#e7b4ad" />
      <polygon points="-4.8,-4.4 0,-7.2 4.8,-4.4" fill="#f6e0dc" />
      <circle cx="0" cy="-7.6" r="1.4" fill="#d98f88" />
    </g>
  );
}
function MiniCookie() {
  return (
    <g>
      <circle cx="0" cy="-3.4" r="4.1" fill="#d9a56a" />
      <circle cx="-1.5" cy="-4.3" r="0.85" fill="#8a5a3a" />
      <circle cx="1.7" cy="-2.9" r="0.85" fill="#8a5a3a" />
      <circle cx="-0.4" cy="-1.8" r="0.75" fill="#8a5a3a" />
    </g>
  );
}
function MiniMuffin() {
  return (
    <g>
      <path d="M-4 -4.4 h8 l-0.9 3.4 a1.5 1.5 0 0 1 -1.5 1 h-3.2 a1.5 1.5 0 0 1 -1.5 -1 Z" fill="#e0a94e" />
      <path d="M-2.6 -4.2 v3.6 M0 -4.2 v4.2 M2.6 -4.2 v3.6" stroke="#c98f36" strokeWidth="0.65" opacity="0.6" />
      <ellipse cx="0" cy="-5.8" rx="5" ry="2.9" fill="#cbb08c" />
      <circle cx="-1.8" cy="-6.4" r="1" fill="#9fb6d6" />
      <circle cx="1.5" cy="-5.5" r="1" fill="#7d95bd" />
      <circle cx="0.2" cy="-7.3" r="0.85" fill="#9fb6d6" />
    </g>
  );
}

function PastryCase() {
  // Isometric glass vitrine: base follows the counter's 2:1 slope.
  // Box axes — length runs with the counter (down-left), depth toward camera (down-right).
  // Top face A(44,4) D(54,9) C(14,29) B(4,24); height 20.
  return (
    <svg viewBox="0 0 58 52">
      {/* interior back hint */}
      <polygon points="44,4 4,24 4,44 44,24" fill="#f4e9cf" opacity="0.6" />
      {/* pastries inside: top shelf then base shelf, along the sloped shelves */}
      <g transform="translate(42 21)"><MiniCroissant /></g>
      <g transform="translate(26 29)"><MiniCake /></g>
      <g transform="translate(40 32)"><MiniCookie /></g>
      <g transform="translate(26 39)"><MiniMuffin /></g>
      {/* shelf edge (mid-height, parallel to the length axis) */}
      <line x1="54" y1="19" x2="14" y2="39" stroke="var(--wood-deep)" strokeWidth="1.3" opacity="0.7" />
      <line x1="54" y1="17.6" x2="14" y2="37.6" stroke="#fffdf6" strokeWidth="0.9" opacity="0.5" />
      {/* glass faces (translucent, over the pastries) */}
      <polygon points="54,9 14,29 14,49 54,29" fill="rgba(255,253,246,0.32)" />
      <polygon points="4,24 14,29 14,49 4,44" fill="rgba(255,253,246,0.45)" />
      <polygon points="44,4 54,9 14,29 4,24" fill="rgba(255,255,255,0.5)" />
      {/* sheen */}
      <line x1="46" y1="14" x2="26" y2="26" stroke="#fff" strokeWidth="1.6" opacity="0.35" />
      {/* wood base rails */}
      <polygon points="54,26 14,46 14,49 54,29" fill="var(--wood-deep)" />
      <polygon points="4,41 14,46 14,49 4,44" fill="color-mix(in srgb, var(--wood-deep) 80%, #5b4636)" />
      {/* frame edges */}
      <g stroke="var(--wood-deep)" strokeWidth="1.4" fill="none" strokeLinejoin="round" strokeLinecap="round">
        <polygon points="44,4 54,9 14,29 4,24" />
        <line x1="54" y1="9" x2="54" y2="29" />
        <line x1="14" y1="29" x2="14" y2="49" />
        <line x1="4" y1="24" x2="4" y2="44" />
      </g>
    </svg>
  );
}

function Vase() {
  return (
    <svg viewBox="0 0 20 30">
      <path d="M7 14 h6 l1.5 10 a2.5 2.5 0 0 1 -2.5 3 h-4 a2.5 2.5 0 0 1 -2.5 -3 Z" fill="#b9d1da" />
      <circle cx="6" cy="8" r="3.4" fill="#e7b4ad" />
      <circle cx="13" cy="6" r="3.4" fill="#f4d9a0" />
      <circle cx="10" cy="11" r="3" fill="#d98f88" />
      <path d="M8 14 q1 -4 -2 -8 M12 14 q0 -5 2 -9" stroke="#7e9a6e" strokeWidth="1.4" fill="none" />
    </svg>
  );
}

function Table() {
  // squat café table: top surface sits at a seated guest's chest height
  return (
    <svg viewBox="0 0 62 50">
      <ellipse cx="31" cy="44" rx="23" ry="6.5" fill="rgba(122,79,45,0.22)" style={{ filter: 'blur(2px)' }} />
      <rect x="28" y="22" width="6" height="20" fill="var(--wood-deep)" />
      <ellipse cx="31" cy="41" rx="8.5" ry="3.5" fill="var(--wood-deep)" />
      <ellipse cx="31" cy="19" rx="27" ry="13.5" fill="color-mix(in srgb, var(--wood-deep) 85%, #5b4636)" />
      <ellipse cx="31" cy="16" rx="27" ry="13.5" fill="color-mix(in srgb, var(--wood) 90%, #fff)" />
      <ellipse cx="31" cy="16" rx="19" ry="9" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="2" />
    </svg>
  );
}

function Chair({ tone }: { tone: string }) {
  return (
    <svg viewBox="0 0 36 38">
      <ellipse cx="18" cy="33" rx="13" ry="4.5" fill="rgba(122,79,45,0.22)" style={{ filter: 'blur(1.5px)' }} />
      <rect x="10" y="22" width="4.5" height="11" rx="2" fill="var(--wood-deep)" />
      <rect x="21.5" y="22" width="4.5" height="11" rx="2" fill="var(--wood-deep)" />
      <ellipse cx="18" cy="20" rx="14" ry="7.5" fill="var(--wood-deep)" />
      <ellipse cx="18" cy="17" rx="14" ry="7.5" fill={tone} />
      <circle cx="18" cy="17" r="1.6" fill="rgba(91,70,54,0.35)" />
    </svg>
  );
}

function Plant() {
  return (
    <svg viewBox="0 0 58 84">
      <ellipse cx="29" cy="78" rx="20" ry="6" fill="rgba(122,79,45,0.22)" style={{ filter: 'blur(2px)' }} />
      <path d="M19 56 h20 l-2.5 20 a4 4 0 0 1 -4 4 h-7 a4 4 0 0 1 -4 -4 Z" fill="#cf8f68" />
      <ellipse cx="29" cy="34" rx="22" ry="26" fill="#a7bd97" />
      <ellipse cx="17" cy="26" rx="12" ry="15" fill="#aecb90" />
      <ellipse cx="40" cy="24" rx="11" ry="14" fill="#7e9a6e" opacity="0.8" />
      <path d="M29 58 v-24 M29 42 q-8 -4 -10 -12 M29 46 q8 -5 10 -14" stroke="#6d8a5c" strokeWidth="1.6" fill="none" opacity="0.6" />
    </svg>
  );
}

function CakeStand() {
  return (
    <svg viewBox="0 0 30 36">
      <ellipse cx="15" cy="32" rx="9" ry="3" fill="rgba(122,79,45,0.22)" style={{ filter: 'blur(1.5px)' }} />
      <ellipse cx="15" cy="30" rx="6" ry="2" fill="var(--wood-deep)" />
      <rect x="13.5" y="20" width="3" height="10" fill="var(--wood-deep)" />
      <ellipse cx="15" cy="20" rx="11" ry="3.2" fill="#fffdf6" />
      <ellipse cx="15" cy="21" rx="11" ry="3.2" fill="#e6d4b4" opacity="0.5" />
      {/* cake */}
      <path d="M7 18 q0 -8 8 -8 q8 0 8 8 Z" fill="#f6e0dc" />
      <rect x="7.4" y="14.6" width="15.2" height="2.2" fill="#e7b4ad" />
      <path d="M7 18 q0 -8 8 -8 q8 0 8 8" fill="none" stroke="#fff" strokeWidth="0.8" opacity="0.4" />
      <circle cx="15" cy="9" r="1.7" fill="#d98f88" />
    </svg>
  );
}

function TipJar() {
  return (
    <svg viewBox="0 0 16 24">
      <ellipse cx="8" cy="22" rx="6" ry="2" fill="rgba(122,79,45,0.22)" style={{ filter: 'blur(1.5px)' }} />
      <path d="M3 8 h10 v11 a2 2 0 0 1 -2 2 h-6 a2 2 0 0 1 -2 -2 Z" fill="rgba(185,209,218,0.55)" />
      <ellipse cx="6" cy="17" rx="2.4" ry="1.6" fill="#e8b45a" />
      <ellipse cx="10.4" cy="16" rx="2.4" ry="1.6" fill="#c98f36" />
      <ellipse cx="8" cy="19" rx="2.4" ry="1.6" fill="#e8b45a" />
      <rect x="3" y="5.6" width="10" height="3.4" rx="1.5" fill="var(--wood-deep)" />
      <path d="M8 11.4 q-1.4 -1.6 -2.4 -0.4 q-1 1.2 2.4 3.2 q3.4 -2 2.4 -3.2 q-1 -1.2 -2.4 0.4 Z" fill="#e7b4ad" />
    </svg>
  );
}

function Candle() {
  return (
    <svg viewBox="0 0 12 20">
      <ellipse cx="6" cy="18" rx="4" ry="1.5" fill="rgba(122,79,45,0.22)" style={{ filter: 'blur(1px)' }} />
      <rect x="3.5" y="6" width="5" height="12" rx="2" fill="#f4e9cf" />
      <rect x="3.5" y="6" width="5" height="2.6" rx="1.6" fill="#e6d4b4" />
      <rect x="5.6" y="3" width="0.8" height="3" fill="#5b4636" />
      <ellipse cx="6" cy="1.8" rx="2.2" ry="3.4" fill="#ffdf9e" opacity="0.4" style={{ filter: 'blur(1px)' }} />
      <g className="lamp-bulb">
        <ellipse cx="6" cy="2" rx="1.5" ry="2.5" fill="#f4d9a0" />
        <ellipse cx="6" cy="2.4" rx="0.8" ry="1.5" fill="#f0a86a" />
      </g>
    </svg>
  );
}

function FloorPlant() {
  return (
    <svg viewBox="0 0 50 88">
      <ellipse cx="25" cy="82" rx="15" ry="5" fill="rgba(122,79,45,0.22)" style={{ filter: 'blur(2px)' }} />
      {/* tall fern blades */}
      <path d="M25 62 q-3 -30 -12 -46 q13 16 15 46 Z" fill="#a7bd97" />
      <path d="M25 62 q3 -28 13 -44 q-14 16 -16 44 Z" fill="#7e9a6e" opacity="0.85" />
      <path d="M25 62 q-1 -36 -1 -54 q3 20 3 54 Z" fill="#aecb90" />
      <path d="M25 60 q-9 -3 -13 -13 M25 54 q9 -4 12 -14 M25 48 q-7 -2 -9 -10"
        stroke="#6d8a5c" strokeWidth="1.4" fill="none" opacity="0.55" />
      {/* pot */}
      <path d="M16 58 h18 l-2.5 20 a4 4 0 0 1 -4 3.5 h-5 a4 4 0 0 1 -4 -3.5 Z" fill="#c98b5e" />
      <path d="M16 58 h18 l-0.6 4.6 h-16.8 Z" fill="#b6784f" />
    </svg>
  );
}

function Barrel() {
  return (
    <svg viewBox="0 0 42 50">
      <ellipse cx="21" cy="46" rx="15" ry="4" fill="rgba(122,79,45,0.22)" style={{ filter: 'blur(2px)' }} />
      <path d="M9 16 q-3 13 0 26 q12 5 24 0 q3 -13 0 -26 q-12 -5 -24 0 Z" fill="#cf9a6b" />
      <path d="M8 22 q13 5 26 0 M8 36 q13 5 26 0" stroke="#8a5a3a" strokeWidth="2.4" fill="none" opacity="0.7" />
      <path d="M9 16 q-3 13 0 26" stroke="#5b4636" strokeWidth="1.4" fill="none" opacity="0.3" />
      <ellipse cx="21" cy="16" rx="12" ry="4" fill="#b6784f" />
      <ellipse cx="21" cy="15.5" rx="9" ry="3" fill="#5b4636" />
      {/* coffee beans piled on top */}
      <ellipse cx="18" cy="14.5" rx="1.6" ry="1.1" fill="#7c5334" transform="rotate(-20 18 14.5)" />
      <ellipse cx="23" cy="15" rx="1.6" ry="1.1" fill="#6b4a2f" transform="rotate(25 23 15)" />
      <ellipse cx="21" cy="13.5" rx="1.6" ry="1.1" fill="#8a5a3a" transform="rotate(10 21 13.5)" />
    </svg>
  );
}

function Teapot() {
  return (
    <svg viewBox="0 0 24 18">
      <ellipse cx="12" cy="16" rx="8" ry="2" fill="rgba(122,79,45,0.22)" style={{ filter: 'blur(1px)' }} />
      <ellipse cx="12" cy="11" rx="8" ry="6" fill="#e7b4ad" />
      <ellipse cx="12" cy="10" rx="8" ry="5" fill="#efc3bd" />
      <path d="M4 11 q-3 -1 -3.5 -4 q2.5 1.4 4.5 2.4 Z" fill="#e7b4ad" />
      <path d="M20 8 q4 1 3.5 5 q-1.6 -0.4 -3 -1.4" fill="none" stroke="#e7b4ad" strokeWidth="1.8" />
      <path d="M8 5.5 q4 -3 8 0 Z" fill="#d98f88" />
      <circle cx="12" cy="4.2" r="1.4" fill="#d98f88" />
      <path d="M6.5 9.5 q5.5 2.5 11 0" stroke="#fff" strokeWidth="0.9" opacity="0.4" fill="none" />
    </svg>
  );
}

function CoatRack() {
  return (
    <svg viewBox="0 0 34 84">
      <ellipse cx="17" cy="80" rx="11" ry="4" fill="rgba(122,79,45,0.22)" style={{ filter: 'blur(2px)' }} />
      <rect x="15.5" y="12" width="3" height="66" rx="1.5" fill="var(--wood-deep)" />
      <path d="M17 78 l-8 2 M17 78 l8 2 M17 78 l-6 -2 M17 78 l6 -2" stroke="var(--wood-deep)" strokeWidth="2.4" strokeLinecap="round" />
      {/* hooks */}
      <path d="M16 16 q-6 0 -7 5 M18 16 q6 0 7 5" stroke="var(--wood-deep)" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      {/* a hanging coat + scarf */}
      <path d="M9 22 q-3 14 0 26 q8 3 8 -2 q0 -18 -3 -25 Z" fill="#7e9a6e" />
      <path d="M9 22 q-3 14 0 26" stroke="#6d8a5c" strokeWidth="1" fill="none" opacity="0.5" />
      <path d="M25 21 q3 10 -1 16 q-2 -1 -2 -4 q1 -6 0 -11 Z" fill="#e7b4ad" />
      {/* a little hat on top */}
      <ellipse cx="17" cy="12" rx="7" ry="2" fill="#c98b5e" />
      <path d="M12 12 q0 -6 5 -6 q5 0 5 6 Z" fill="#d99b6a" />
    </svg>
  );
}

function Crates() {
  return (
    <svg viewBox="0 0 44 46">
      <ellipse cx="22" cy="42" rx="16" ry="4" fill="rgba(122,79,45,0.22)" style={{ filter: 'blur(2px)' }} />
      {/* lower crate */}
      <polygon points="22,20 40,29 22,38 4,29" fill="#cf9a6b" />
      <polygon points="4,29 22,38 22,44 4,35" fill="#a86f45" />
      <polygon points="40,29 22,38 22,44 40,35" fill="#b6784f" />
      <line x1="13" y1="32.5" x2="13" y2="38.5" stroke="#8a5a3a" strokeWidth="1" opacity="0.5" />
      <line x1="31" y1="32.5" x2="31" y2="38.5" stroke="#8a5a3a" strokeWidth="1" opacity="0.5" />
      {/* upper crate */}
      <polygon points="22,6 37,13.5 22,21 7,13.5" fill="#d9a878" />
      <polygon points="7,13.5 22,21 22,26 7,18.5" fill="#a86f45" />
      <polygon points="37,13.5 22,21 22,26 37,18.5" fill="#b6784f" />
      {/* coffee sack on top */}
      <path d="M17 8 q5 -3 10 0 q1 5 -1 8 q-4 2 -8 0 q-2 -3 -1 -8 Z" fill="#e3d3b0" />
      <ellipse cx="18" cy="9" rx="1.2" ry="0.8" fill="#7c5334" />
      <ellipse cx="24" cy="9.6" rx="1.2" ry="0.8" fill="#6b4a2f" />
    </svg>
  );
}

function AFrame() {
  return (
    <svg viewBox="0 0 40 46">
      <ellipse cx="20" cy="43" rx="14" ry="3.5" fill="rgba(122,79,45,0.22)" style={{ filter: 'blur(2px)' }} />
      {/* back leg */}
      <polygon points="20,6 30,42 26,42 17,9" fill="var(--wood-deep)" opacity="0.75" />
      {/* board */}
      <polygon points="20,4 8,42 24,42 20,4" fill="#4a5450" />
      <polygon points="20,4 8,42 24,42 20,4" fill="none" stroke="var(--wood-deep)" strokeWidth="2.2" strokeLinejoin="round" />
      {/* chalk text */}
      <text x="17" y="18" fontSize="6" fontFamily="var(--font-head)" fill="#f4ecda" textAnchor="middle" transform="rotate(-6 17 18)">Today</text>
      <line x1="12" y1="24" x2="21" y2="24" stroke="#e7b4ad" strokeWidth="1.4" strokeLinecap="round" transform="rotate(-6 16 24)" />
      <line x1="11" y1="30" x2="20" y2="30" stroke="#a7bd97" strokeWidth="1.4" strokeLinecap="round" transform="rotate(-6 15 30)" />
      <line x1="10" y1="36" x2="18" y2="36" stroke="#f4d9a0" strokeWidth="1.4" strokeLinecap="round" transform="rotate(-6 14 36)" />
    </svg>
  );
}
