import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Ingredient, Weather } from '../game/types';
import { DOOR_TILE, SEATS, WALK_SPEED, blockedTiles, findPath, type Tile } from '../game/iso';
import { RECIPES, RECIPE_MAP } from '../data/recipes';
import { CUSTOMERS, CUSTOMER_MAP } from '../data/customers';
import { LEVELS, THEMES, DECORATIONS, UPGRADES, WEATHER_INFO } from '../data/misc';
import { EMPLOYEE_MAP } from '../data/employees';
import { sfx } from '../utils/audio';

// ------------------------------------------------------------
// Types
// ------------------------------------------------------------
export type Tab = 'cafe' | 'recipes' | 'shop' | 'inventory' | 'customize' | 'progress';

export interface ActiveCustomer {
  uid: string;
  defId: string;
  recipeId: string;
  seat: number;
  state: 'entering' | 'seated' | 'served' | 'leaving';
  /** current walk route (door→chair while entering, chair→door while leaving) */
  path: Tile[];
  /** fractional tiles traversed along path */
  prog: number;
  /** seconds a served guest keeps sitting before walking out */
  lingerT: number;
  patienceMax: number;
  patience: number;
  line: string;
  stars?: number;
}

export interface Toast {
  id: string;
  icon: string;
  text: string;
}

export interface DaySummary {
  day: number;
  customers: number;
  orders: number;
  revenue: number;
  tips: number;
  rating: number;
  highlight: string;
}

interface Persisted {
  coins: number;
  day: number;
  renown: number;           // happy customers → drives level
  repScore: number;         // 0-5 star rating
  totalServed: number;
  totalHappy: number;
  totalEarned: number;
  perfectDrinks: number;
  dessertsSold: number;
  ingredients: Record<Ingredient, number>;
  upgrades: Record<string, number>;
  theme: string;
  decorations: string[];
  cat: boolean;
  employees: string[];
  achievements: string[];
  settings: { music: boolean; sfx: boolean; musicVol: number; sfxVol: number; reducedMotion: boolean };
  hasSave: boolean;
  /** wall-clock ms of the last meaningful progress change; drives newest-wins cloud sync */
  savedAt: number;
}

interface Runtime {
  booted: boolean;
  screen: 'menu' | 'game';
  tab: Tab;
  panel: null | 'settings' | 'summary' | 'achievement' | 'levelup';
  dayActive: boolean;
  dayTime: number;          // seconds elapsed in current day
  dayLength: number;
  nextSpawnAt: number;
  weather: Weather;
  customers: ActiveCustomer[];
  /** dayTime until which the door hangs open (someone just passed through) */
  doorOpenUntil: number;
  activeUid: string | null; // customer currently being served (prep open)
  toasts: Toast[];
  todayCustomers: number;
  todayOrders: number;
  todayRevenue: number;
  todayTips: number;
  summary: DaySummary | null;
  lastAchievement: string | null;
  levelUpTo: number | null;
  catMsgShown: boolean;
  floatCoins: { id: string; amount: number; seat: number }[];
  staffCd: Record<string, number>;
}

export type GameState = Persisted & Runtime & Actions;

interface Actions {
  boot: () => void;
  newGame: () => void;
  resetSave: () => void;
  startGame: () => void;
  goMenu: () => void;
  setTab: (t: Tab) => void;
  openPanel: (p: Runtime['panel']) => void;
  pushToast: (icon: string, text: string) => void;
  dismissToast: (id: string) => void;

  openDay: () => void;
  tick: (dt: number) => void;
  selectCustomer: (uid: string) => void;
  closePrep: () => void;
  completeOrder: (uid: string, stars: number) => void;
  endDay: () => void;

  buyIngredient: (id: Ingredient, qty: number) => void;
  buyUpgrade: (id: string) => void;
  buyTheme: (id: string) => void;
  buyDecoration: (id: string) => void;
  adoptCat: () => void;
  hireEmployee: (id: string) => void;
  toggleSetting: (k: 'music' | 'sfx' | 'reducedMotion') => void;
  setVolume: (k: 'musicVol' | 'sfxVol', v: number) => void;
}

// ------------------------------------------------------------
// Helpers
// ------------------------------------------------------------
const uid = () => Math.random().toString(36).slice(2, 9);
const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

function hasIngredients(ingredients: Record<Ingredient, number>, recipeId: string): boolean {
  const r = RECIPE_MAP[recipeId];
  if (!r) return false;
  for (const [k, v] of Object.entries(r.ingredients)) {
    if ((ingredients as any)[k] < (v as number)) return false;
  }
  return true;
}

const START_INGREDIENTS: Record<Ingredient, number> = {
  beans: 20, milk: 20, matcha: 10, chocolate: 10, strawberry: 8,
  sugar: 25, flour: 15, butter: 12, lemon: 8, blueberry: 8,
};

export const DEFAULTS: Persisted = {
  coins: 150,
  day: 1,
  renown: 0,
  repScore: 4.2,
  totalServed: 0,
  totalHappy: 0,
  totalEarned: 0,
  perfectDrinks: 0,
  dessertsSold: 0,
  ingredients: { ...START_INGREDIENTS },
  upgrades: { machine: 0, milkstation: 0, oven: 0 },
  theme: 'classic',
  decorations: [],
  cat: false,
  employees: [],
  achievements: [],
  settings: { music: true, sfx: true, musicVol: 0.5, sfxVol: 0.7, reducedMotion: false },
  hasSave: false,
  savedAt: 0,
};

export function levelForRenown(renown: number): number {
  let lvl = 1;
  for (const L of LEVELS) if (renown >= L.repNeeded) lvl = L.level;
  return lvl;
}

export function seatsForLevel(level: number): number {
  return Math.min(6, 1 + level); // L1→2 ... L5→6
}

export function unlockedRecipeIds(level: number): string[] {
  return RECIPES.filter((r) => r.unlockLevel <= level).map((r) => r.id);
}

function weightedWeather(day: number): Weather {
  const roll = Math.random();
  if (day % 7 === 0) return 'festival';
  if (roll < 0.28) return 'rainy';
  if (roll < 0.45) return 'evening';
  if (roll < 0.68) return 'cloudy';
  return 'sunny';
}

const HIGHLIGHTS = [
  'Your café had its busiest afternoon yet!',
  'A gentle, lovely day at the counter.',
  'The whole street smelled of fresh coffee.',
  'Regulars left with the warmest smiles.',
  'Sunlight, steam, and good company.',
];

// ------------------------------------------------------------
// Store
// ------------------------------------------------------------
export const useGame = create<GameState>()(
  persist(
    (set, get) => ({
      ...DEFAULTS,
      // runtime
      booted: false,
      screen: 'menu',
      tab: 'cafe',
      panel: null,
      dayActive: false,
      dayTime: 0,
      dayLength: 165,
      nextSpawnAt: 2,
      weather: 'sunny',
      customers: [],
      doorOpenUntil: 0,
      activeUid: null,
      toasts: [],
      todayCustomers: 0,
      todayOrders: 0,
      todayRevenue: 0,
      todayTips: 0,
      summary: null,
      lastAchievement: null,
      levelUpTo: null,
      catMsgShown: false,
      floatCoins: [],
      staffCd: {},

      boot: () => set({ booted: true }),

      newGame: () => {
        set({ ...DEFAULTS, hasSave: true, savedAt: Date.now(), screen: 'game', tab: 'cafe' });
        get().openDay();
      },

      resetSave: () => {
        set({
          ...DEFAULTS,
          savedAt: Date.now(),
          screen: 'menu', tab: 'cafe', panel: null, dayActive: false,
          customers: [], activeUid: null, summary: null, dayTime: 0,
          todayCustomers: 0, todayOrders: 0, todayRevenue: 0, todayTips: 0,
        });
      },

      startGame: () => {
        const g = get();
        set({ screen: 'game', hasSave: true });
        if (!g.dayActive && g.customers.length === 0) g.openDay();
      },

      goMenu: () => set({ screen: 'menu' }),
      setTab: (t) => { sfx.click(); set({ tab: t }); },
      openPanel: (p) => set({ panel: p }),

      pushToast: (icon, text) => {
        const id = uid();
        set((s) => ({ toasts: [...s.toasts, { id, icon, text }] }));
        setTimeout(() => get().dismissToast(id), 3400);
      },
      dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

      // ------- Day loop -------
      openDay: () => {
        const g = get();
        const weather = weightedWeather(g.day);
        set({
          dayActive: true, dayTime: 0, nextSpawnAt: 1.5,
          weather, customers: [], doorOpenUntil: 0, activeUid: null,
          todayCustomers: 0, todayOrders: 0, todayRevenue: 0, todayTips: 0,
          summary: null, panel: null, tab: 'cafe', catMsgShown: false, staffCd: {},
        });
        get().pushToast(WEATHER_INFO[weather].emoji, `${WEATHER_INFO[weather].name} — ${WEATHER_INFO[weather].desc}`);
      },

      tick: (dt) => {
        const g = get();
        if (!g.dayActive || g.screen !== 'game') return;

        const level = levelForRenown(g.renown);
        const maxSeats = seatsForLevel(level);
        let { dayTime, nextSpawnAt } = g;
        dayTime += dt;

        const blocked = blockedTiles(maxSeats, g.decorations);
        const gone: ActiveCustomer[] = [];      // reached the door this frame
        const impatient: ActiveCustomer[] = [];
        let customers = g.customers.map((c) => {
          if (c.state === 'entering' || c.state === 'leaving') {
            const prog = c.prog + dt * WALK_SPEED;
            const done = prog >= c.path.length - 1;
            if (!done) return { ...c, prog };
            if (c.state === 'entering') return { ...c, prog, state: 'seated' as const };
            gone.push(c);
            return c; // filtered out below
          }
          if (c.state === 'seated') {
            const drain = dt * (g.weather === 'evening' ? 0.8 : 1) * (g.cat ? 0.92 : 1);
            const patience = c.patience - drain;
            if (patience > 0) return { ...c, patience };
            impatient.push(c);
            const back = findPath(SEATS[c.seat].chair, DOOR_TILE, blocked) ?? [SEATS[c.seat].chair, DOOR_TILE];
            return { ...c, state: 'leaving' as const, path: back, prog: 0, patience: 0 };
          }
          if (c.state === 'served') {
            const lingerT = c.lingerT - dt;
            if (lingerT > 0) return { ...c, lingerT };
            const back = findPath(SEATS[c.seat].chair, DOOR_TILE, blocked) ?? [SEATS[c.seat].chair, DOOR_TILE];
            return { ...c, state: 'leaving' as const, path: back, prog: 0, lingerT: 0 };
          }
          return c;
        });
        customers = customers.filter((c) => !gone.includes(c));
        if (gone.length) set({ doorOpenUntil: dayTime + 0.7 });

        if (impatient.length) {
          sfx.sad();
          // impatient leaves nudge reputation down slightly
          set({ repScore: clamp(g.repScore - impatient.length * 0.06, 1, 5) });
          if (g.activeUid && impatient.some((l) => l.uid === g.activeUid)) {
            set({ activeUid: null });
          }
          get().pushToast('💨', `${impatient.map((l) => CUSTOMER_MAP[l.defId].name).join(' & ')} couldn’t wait…`);
        }

        // spawning
        const seatedCount = customers.filter((c) => c.state !== 'leaving').length;
        const spawnEvery = g.weather === 'rainy' ? 7 : g.weather === 'festival' ? 6 : 9;
        const timeLeft = g.dayLength - dayTime;
        if (dayTime >= nextSpawnAt && seatedCount < maxSeats && timeLeft > 12) {
          const newC = spawnCustomer(g, customers);
          if (newC) {
            customers = [...customers, newC];
            sfx.bell();
            set({ todayCustomers: g.todayCustomers + 1, doorOpenUntil: dayTime + 0.7 });
          }
          const variance = 2 + Math.random() * 3;
          nextSpawnAt = dayTime + spawnEvery * (0.7 + Math.random() * 0.6) - variance * 0.4;
        }

        // cozy cat message
        if (g.cat && !g.catMsgShown && dayTime > 40 && Math.random() < 0.02) {
          set({ catMsgShown: true });
          get().pushToast('🐱', 'Your cat made the café feel extra cozy today.');
        }

        set({ dayTime, nextSpawnAt, customers });

        // ---- employees auto-serve waiting guests ----
        if (g.employees.length) {
          const cd = { ...(g.staffCd || {}) };
          for (const empId of g.employees) {
            const emp = EMPLOYEE_MAP[empId];
            if (!emp) continue;
            cd[empId] = (cd[empId] ?? emp.interval) - dt;
            if (cd[empId] <= 0) {
              cd[empId] = emp.interval;
              const cur = get();
              const target = cur.customers
                .filter((x) => x.state === 'seated' && x.uid !== cur.activeUid && hasIngredients(cur.ingredients, x.recipeId))
                .sort((a, b) => a.patience - b.patience)[0];
              if (target) get().completeOrder(target.uid, emp.stars);
            }
          }
          set({ staffCd: cd });
        }

        // end of day — wait for the last guest to walk out (hard cap +25s)
        if (dayTime >= g.dayLength && (customers.length === 0 || dayTime >= g.dayLength + 25)) {
          get().endDay();
        }
      },

      selectCustomer: (uidStr) => {
        const g = get();
        const c = g.customers.find((x) => x.uid === uidStr);
        if (!c || c.state !== 'seated') return;
        const recipe = RECIPE_MAP[c.recipeId];
        // ingredient check
        for (const [ing, need] of Object.entries(recipe.ingredients)) {
          if ((g.ingredients as any)[ing] < (need as number)) {
            get().pushToast('🛍', `Out of ${ing}! Restock in the Shop.`);
            get().setTab('shop');
            return;
          }
        }
        sfx.pop();
        set({ activeUid: uidStr });
      },

      closePrep: () => set({ activeUid: null }),

      completeOrder: (uidStr, stars) => {
        const g = get();
        const c = g.customers.find((x) => x.uid === uidStr);
        if (!c) return;
        const def = CUSTOMER_MAP[c.defId];
        const recipe = RECIPE_MAP[c.recipeId];

        // consume ingredients
        const ing = { ...g.ingredients };
        for (const [k, v] of Object.entries(recipe.ingredients)) {
          (ing as any)[k] = Math.max(0, (ing as any)[k] - (v as number));
        }

        // economy
        const wf = g.weather === 'festival' ? 1.4 : g.weather === 'sunny' ? 1.1 : 1;
        const payment = Math.round(recipe.price * (stars >= 3 ? 1 : 0.5 + stars * 0.15));
        const tipRate = [0, 0, 0.04, 0.12, 0.24, 0.4][stars] ?? 0;
        let tip = Math.round(recipe.price * tipRate * def.spending * wf);
        if (g.cat) tip = Math.round(tip * 1.05);
        const gain = payment + tip;

        // reputation EMA
        const repScore = clamp(g.repScore * 0.9 + stars * 0.1, 1, 5);
        const happy = stars >= 3;
        const renown = g.renown + (happy ? 1 : 0);

        const line = happy ? pick(def.lines.happy) : pick(def.lines.meh);

        const customers = g.customers.map((x) =>
          x.uid === uidStr ? { ...x, state: 'served' as const, line, stars, lingerT: 1.8 } : x,
        );

        sfx.coin();
        if (happy) sfx.happy();

        const floatId = uid();
        set({
          ingredients: ing,
          savedAt: Date.now(),
          coins: g.coins + gain,
          totalEarned: g.totalEarned + gain,
          totalServed: g.totalServed + 1,
          totalHappy: g.totalHappy + (happy ? 1 : 0),
          perfectDrinks: g.perfectDrinks + (stars === 5 ? 1 : 0),
          dessertsSold: g.dessertsSold + (recipe.category === 'food' ? 1 : 0),
          repScore,
          renown,
          customers,
          activeUid: null,
          todayOrders: g.todayOrders + 1,
          todayRevenue: g.todayRevenue + payment,
          todayTips: g.todayTips + tip,
          floatCoins: [...g.floatCoins, { id: floatId, amount: gain, seat: c.seat }],
        });
        setTimeout(() => set((s) => ({ floatCoins: s.floatCoins.filter((f) => f.id !== floatId) })), 1500);

        // level up check
        const prevLevel = levelForRenown(g.renown);
        const newLevel = levelForRenown(renown);
        if (newLevel > prevLevel) {
          set({ levelUpTo: newLevel, panel: 'levelup' });
          sfx.sparkle();
        }

        checkAchievements(get, set);
      },

      endDay: () => {
        const g = get();
        if (!g.dayActive) return;
        const summary: DaySummary = {
          day: g.day,
          customers: g.todayCustomers,
          orders: g.todayOrders,
          revenue: g.todayRevenue,
          tips: g.todayTips,
          rating: g.repScore,
          highlight: pick(HIGHLIGHTS),
        };
        set({
          dayActive: false,
          customers: [],
          activeUid: null,
          day: g.day + 1,
          savedAt: Date.now(),
          summary,
          panel: 'summary',
        });
        checkAchievements(get, set);
      },

      // ------- Shop / economy -------
      buyIngredient: (id, qty) => {
        const g = get();
        const info = { beans: 6, milk: 5, matcha: 10, chocolate: 9, strawberry: 12, sugar: 3, flour: 4, butter: 6, lemon: 8, blueberry: 11 } as Record<Ingredient, number>;
        const cost = info[id] * qty;
        if (g.coins < cost) { get().pushToast('💰', 'Not enough coins.'); return; }
        sfx.click();
        set({
          coins: g.coins - cost,
          savedAt: Date.now(),
          ingredients: { ...g.ingredients, [id]: g.ingredients[id] + qty },
        });
      },

      buyUpgrade: (id) => {
        const g = get();
        const up = UPGRADES.find((u) => u.id === id)!;
        const cur = g.upgrades[id] ?? 0;
        const next = cur + 1;
        if (next >= up.levels.length) return;
        const cost = up.levels[next].cost;
        if (g.coins < cost) { get().pushToast('💰', 'Not enough coins.'); return; }
        sfx.sparkle();
        set({ coins: g.coins - cost, savedAt: Date.now(), upgrades: { ...g.upgrades, [id]: next } });
        get().pushToast(up.emoji, `${up.name} upgraded to ${up.levels[next].label}!`);
      },

      buyTheme: (id) => {
        const g = get();
        const th = THEMES.find((t) => t.id === id)!;
        if (g.theme === id) return;
        if (g.coins < th.cost) { get().pushToast('💰', 'Not enough coins.'); return; }
        sfx.sparkle();
        set({ coins: g.coins - th.cost, savedAt: Date.now(), theme: id });
        get().pushToast('🎨', `${th.name} theme applied!`);
      },

      buyDecoration: (id) => {
        const g = get();
        if (g.decorations.includes(id)) {
          // toggle placement off = remove (refund not given; just toggle display)
          set({ decorations: g.decorations.filter((d) => d !== id), savedAt: Date.now() });
          sfx.click();
          return;
        }
        const dec = DECORATIONS.find((d) => d.id === id)!;
        if (g.coins < dec.cost) { get().pushToast('💰', 'Not enough coins.'); return; }
        sfx.sparkle();
        set({ coins: g.coins - dec.cost, savedAt: Date.now(), decorations: [...g.decorations, id] });
        get().pushToast(dec.emoji, `${dec.name} added to your café!`);
        checkAchievements(get, set);
      },

      adoptCat: () => {
        const g = get();
        if (g.cat) return;
        const COST = 250;
        if (g.coins < COST) { get().pushToast('💰', 'Not enough coins.'); return; }
        sfx.happy();
        set({ coins: g.coins - COST, savedAt: Date.now(), cat: true });
        get().pushToast('🐱', 'You adopted a café cat! +5% tips, cozier vibes.');
        checkAchievements(get, set);
      },

      hireEmployee: (id) => {
        const g = get();
        if (g.employees.includes(id)) return;
        const emp = EMPLOYEE_MAP[id];
        if (!emp) return;
        if (g.coins < emp.cost) { get().pushToast('💰', 'Not enough coins.'); return; }
        sfx.sparkle();
        set({ coins: g.coins - emp.cost, savedAt: Date.now(), employees: [...g.employees, id] });
        get().pushToast('🧑‍🍳', `${emp.name} joined your café!`);
      },

      toggleSetting: (k) => {
        const g = get();
        set({ settings: { ...g.settings, [k]: !g.settings[k] } });
      },
      setVolume: (k, v) => {
        const g = get();
        set({ settings: { ...g.settings, [k]: v } });
      },
    }),
    {
      name: 'cozy-cafe-save',
      partialize: (s) => pickPersisted(s),
    },
  ),
);

/** The slice of state that survives reloads — also the blob synced to the cloud. */
export function pickPersisted(s: GameState): Persisted {
  return {
    coins: s.coins, day: s.day, renown: s.renown, repScore: s.repScore,
    totalServed: s.totalServed, totalHappy: s.totalHappy, totalEarned: s.totalEarned,
    perfectDrinks: s.perfectDrinks, dessertsSold: s.dessertsSold,
    ingredients: s.ingredients, upgrades: s.upgrades, theme: s.theme,
    decorations: s.decorations, cat: s.cat, employees: s.employees,
    achievements: s.achievements,
    settings: s.settings, hasSave: s.hasSave, savedAt: s.savedAt,
  };
}

// ------------------------------------------------------------
// Spawn logic
// ------------------------------------------------------------
function spawnCustomer(g: GameState, current: ActiveCustomer[]): ActiveCustomer | null {
  const level = levelForRenown(g.renown);
  const maxSeats = seatsForLevel(level);
  const takenSeats = new Set(current.filter((c) => c.state !== 'leaving').map((c) => c.seat));
  let seat = -1;
  for (let i = 0; i < maxSeats; i++) if (!takenSeats.has(i)) { seat = i; break; }
  if (seat === -1) return null;

  // eligible customers by reputation renown/score
  const eligible = CUSTOMERS.filter((c) => g.renown >= c.unlockRep || g.totalServed * 3 >= c.unlockRep);
  const def = pick(eligible.length ? eligible : [CUSTOMERS[0]]);

  // recipe: favorite if unlocked, else a random unlocked
  const unlocked = unlockedRecipeIds(level);
  const recipeId = unlocked.includes(def.favorite)
    ? def.favorite
    : pick(unlocked);

  // walk route from the door to the chair; if the room is somehow walled off, skip
  const path = findPath(DOOR_TILE, SEATS[seat].chair, blockedTiles(maxSeats, g.decorations));
  if (!path) return null;

  const patience = def.patience * (g.weather === 'evening' ? 1.3 : g.weather === 'rainy' ? 1.1 : 1);
  return {
    uid: uid(),
    defId: def.id,
    recipeId,
    seat,
    state: 'entering',
    path,
    prog: 0,
    lingerT: 0,
    patienceMax: patience,
    patience,
    line: pick(def.lines.enter),
  };
}

// ------------------------------------------------------------
// Achievements
// ------------------------------------------------------------
function checkAchievements(get: () => GameState, set: (p: Partial<GameState>) => void) {
  const g = get();
  const have = new Set(g.achievements);
  const unlock = (id: string) => {
    if (!have.has(id)) {
      have.add(id);
      set({ achievements: [...have], lastAchievement: id, panel: 'achievement' });
      sfx.sparkle();
    }
  };
  if (g.totalServed >= 1) unlock('first_cup');
  if (g.todayCustomers >= 12) unlock('morning_rush');
  if (g.repScore >= 4.8) unlock('five_stars');
  if (g.cat) unlock('cat_cafe');
  if (g.dessertsSold >= 25) unlock('sweet_success');
  if (g.totalEarned >= 5000) unlock('little_business');
  if (g.perfectDrinks >= 10) unlock('perfectionist');
  if (g.decorations.length >= 1) unlock('homey');
}
