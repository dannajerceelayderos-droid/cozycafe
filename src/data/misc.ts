import type {
  Ingredient, Upgrade, Achievement, GameEvent, Weather, ThemeOption, DecorOption,
} from '../game/types';

export const INGREDIENT_INFO: Record<Ingredient, { name: string; emoji: string; cost: number }> = {
  beans:      { name: 'Coffee Beans', emoji: '🫘', cost: 6 },
  milk:       { name: 'Milk',         emoji: '🥛', cost: 5 },
  matcha:     { name: 'Matcha',       emoji: '🍵', cost: 10 },
  chocolate:  { name: 'Cocoa',        emoji: '🍫', cost: 9 },
  strawberry: { name: 'Strawberries', emoji: '🍓', cost: 12 },
  sugar:      { name: 'Sugar',        emoji: '🍯', cost: 3 },
  flour:      { name: 'Flour',        emoji: '🌾', cost: 4 },
  butter:     { name: 'Butter',       emoji: '🧈', cost: 6 },
  lemon:      { name: 'Lemon',        emoji: '🍋', cost: 8 },
  blueberry:  { name: 'Blueberries',  emoji: '🫐', cost: 11 },
};

export const INGREDIENT_ORDER: Ingredient[] = [
  'beans', 'milk', 'matcha', 'chocolate', 'strawberry',
  'sugar', 'flour', 'butter', 'lemon', 'blueberry',
];

export const UPGRADES: Upgrade[] = [
  {
    id: 'machine', name: 'Coffee Machine', emoji: '☕',
    desc: 'Faster, smoother brewing. Widens the “perfect” timing window.',
    levels: [
      { cost: 0, label: 'Basic' },
      { cost: 400, label: 'Upgraded' },
      { cost: 1200, label: 'Premium' },
    ],
  },
  {
    id: 'milkstation', name: 'Milk Station', emoji: '🥛',
    desc: 'Silkier steamed milk. Easier to hit the ideal temperature.',
    levels: [
      { cost: 0, label: 'Basic' },
      { cost: 350, label: 'Upgraded' },
      { cost: 1000, label: 'Premium' },
    ],
  },
  {
    id: 'oven', name: 'Oven', emoji: '🔥',
    desc: 'Bakes pastries evenly. Better plating results.',
    levels: [
      { cost: 0, label: 'Basic' },
      { cost: 500, label: 'Upgraded' },
      { cost: 1400, label: 'Premium' },
    ],
  },
];

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first_cup', name: 'First Cup', emoji: '☕', desc: 'Serve your very first order.' },
  { id: 'morning_rush', name: 'Morning Rush', emoji: '🥐', desc: 'Serve 12 customers in one day.' },
  { id: 'five_stars', name: 'Five Stars', emoji: '⭐', desc: 'Reach a 4.8+ café rating.' },
  { id: 'cat_cafe', name: 'Cat Café', emoji: '🐱', desc: 'Adopt the café cat.' },
  { id: 'sweet_success', name: 'Sweet Success', emoji: '🍰', desc: 'Sell 25 desserts.' },
  { id: 'little_business', name: 'Little Business', emoji: '💰', desc: 'Earn 5,000 coins total.' },
  { id: 'perfectionist', name: 'Perfectionist', emoji: '✨', desc: 'Make 10 perfect drinks.' },
  { id: 'homey', name: 'Home Sweet Café', emoji: '🏡', desc: 'Buy a decoration.' },
];

export const WEATHER_INFO: Record<Weather, GameEvent> = {
  sunny:    { id: 'sunny',    name: 'Sunny Day',      emoji: '☀️', desc: 'Warm light pours in. Everyone’s in a good mood.' },
  rainy:    { id: 'rainy',    name: 'Rainy Day',      emoji: '🌧️', desc: 'Cozy weather brings more customers seeking shelter.' },
  cloudy:   { id: 'cloudy',   name: 'Soft & Cloudy',  emoji: '☁️', desc: 'A calm, gentle sort of day.' },
  festival: { id: 'festival', name: 'Flower Festival', emoji: '🌸', desc: 'Special guests wander in. Tips run generous!' },
  evening:  { id: 'evening',  name: 'Cozy Evening',   emoji: '🌙', desc: 'The lamps glow warm. Patient, gentle guests.' },
};

export const THEMES: ThemeOption[] = [
  { id: 'classic',  name: 'Warm Classic',  cost: 0,   wall: '#f2ddb8', floor: '#d9b48a', accent: '#c98b5e' },
  { id: 'sage',     name: 'Sage Garden',   cost: 300, wall: '#dfe9d2', floor: '#c3b596', accent: '#7e9a6e' },
  { id: 'blush',    name: 'Blush Bakery',  cost: 300, wall: '#f6e0dc', floor: '#e3c2ac', accent: '#d98f88' },
  { id: 'sky',      name: 'Morning Sky',   cost: 500, wall: '#dcebef', floor: '#cdbfa2', accent: '#7fa6b3' },
  { id: 'butter',   name: 'Buttercup',     cost: 500, wall: '#f8ebc4', floor: '#dcc089', accent: '#e0a94e' },
];

export const DECORATIONS: DecorOption[] = [
  { id: 'plant',   name: 'Leafy Plant',    emoji: '🪴', cost: 120 },
  { id: 'flowers', name: 'Fresh Flowers',  emoji: '🌷', cost: 150 },
  { id: 'painting',name: 'Framed Painting',emoji: '🖼️', cost: 200 },
  { id: 'books',   name: 'Little Bookshelf',emoji: '📚', cost: 180 },
  { id: 'lamp',    name: 'Warm Lamp',      emoji: '💡', cost: 160 },
  { id: 'clock',   name: 'Wall Clock',     emoji: '🕰️', cost: 140 },
  { id: 'bunting', name: 'Paper Bunting',  emoji: '🎏', cost: 100 },
  { id: 'rug',     name: 'Cozy Rug',       emoji: '🟫', cost: 130 },
  // ---- new decorations ----
  { id: 'shelf',     name: 'Jar Shelf',       emoji: '🫙', cost: 170 },
  { id: 'wreath',    name: 'Dried Wreath',    emoji: '🌾', cost: 150 },
  { id: 'mirror',    name: 'Round Mirror',    emoji: '🪞', cost: 160 },
  { id: 'cakestand', name: 'Cake Stand',      emoji: '🍰', cost: 220 },
  { id: 'tipjar',    name: 'Tip Jar',         emoji: '🪙', cost: 110 },
  { id: 'candle',    name: 'Table Candle',    emoji: '🕯️', cost: 100 },
  { id: 'floorplant',name: 'Tall Fern',       emoji: '🌿', cost: 190 },
  { id: 'barrel',    name: 'Bean Barrel',     emoji: '🛢️', cost: 140 },
  { id: 'teapot',    name: 'Teapot',          emoji: '🫖', cost: 120 },
  { id: 'coatrack',  name: 'Coat Rack',       emoji: '🧥', cost: 170 },
  { id: 'crates',    name: 'Stacked Crates',  emoji: '📦', cost: 150 },
  { id: 'aframe',    name: 'Menu Board',      emoji: '🪧', cost: 200 },
];

export const LEVELS = [
  { level: 1, name: 'Tiny Café',            repNeeded: 0 },
  { level: 2, name: 'Popular Café',         repNeeded: 20 },
  { level: 3, name: 'Neighborhood Favorite',repNeeded: 45 },
  { level: 4, name: 'Local Café Icon',      repNeeded: 75 },
  { level: 5, name: 'Beloved Café',         repNeeded: 110 },
];
