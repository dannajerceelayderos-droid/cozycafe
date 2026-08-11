import type { Recipe } from '../game/types';

export const RECIPES: Recipe[] = [
  {
    id: 'coffee', name: 'Coffee', emoji: '☕', category: 'drink', price: 45,
    ingredients: { beans: 1 },
    steps: [ { kind: 'brew', label: 'Brew' }, { kind: 'pour', label: 'Pour' } ],
    unlockLevel: 1, tint: '#c98b5e',
  },
  {
    id: 'latte', name: 'Latte', emoji: '☕', category: 'drink', price: 80,
    ingredients: { beans: 1, milk: 1 },
    steps: [ { kind: 'brew', label: 'Brew' }, { kind: 'steam', label: 'Steam milk' }, { kind: 'pour', label: 'Pour' } ],
    unlockLevel: 1, tint: '#d9b48a',
  },
  {
    id: 'matcha', name: 'Matcha Latte', emoji: '🍵', category: 'drink', price: 95,
    ingredients: { matcha: 1, milk: 1, sugar: 1 },
    steps: [ { kind: 'whisk', label: 'Whisk matcha' }, { kind: 'steam', label: 'Steam milk' }, { kind: 'pour', label: 'Pour' } ],
    unlockLevel: 1, tint: '#a7bd97',
  },
  {
    id: 'cocoa', name: 'Hot Chocolate', emoji: '🍫', category: 'drink', price: 85,
    ingredients: { chocolate: 1, milk: 1 },
    steps: [ { kind: 'steam', label: 'Steam milk' }, { kind: 'whisk', label: 'Melt cocoa' }, { kind: 'pour', label: 'Pour' } ],
    unlockLevel: 1, tint: '#b07a52',
  },
  {
    id: 'croissant', name: 'Croissant', emoji: '🥐', category: 'food', price: 60,
    ingredients: { flour: 1, butter: 1 },
    steps: [ { kind: 'plate', label: 'Warm & plate' } ],
    unlockLevel: 1, tint: '#f0c3a0',
  },
  {
    id: 'cookie', name: 'Cookie', emoji: '🍪', category: 'food', price: 40,
    ingredients: { flour: 1, sugar: 1 },
    steps: [ { kind: 'plate', label: 'Plate' } ],
    unlockLevel: 1, tint: '#d9a56a',
  },
  // ---- unlockables ----
  {
    id: 'strawberry_latte', name: 'Strawberry Latte', emoji: '🍓', category: 'drink', price: 120,
    ingredients: { beans: 1, milk: 1, strawberry: 1, sugar: 1 },
    steps: [ { kind: 'brew', label: 'Brew' }, { kind: 'whisk', label: 'Berry syrup' }, { kind: 'steam', label: 'Steam milk' }, { kind: 'pour', label: 'Pour' } ],
    unlockLevel: 2, tint: '#e7b4ad',
  },
  {
    id: 'milk_tea', name: 'Milk Tea', emoji: '🧋', category: 'drink', price: 100,
    ingredients: { milk: 1, sugar: 1 },
    steps: [ { kind: 'steam', label: 'Steep & steam' }, { kind: 'pour', label: 'Pour' } ],
    unlockLevel: 2, tint: '#cbb08c',
  },
  {
    id: 'strawberry_cake', name: 'Strawberry Cake', emoji: '🍰', category: 'food', price: 140,
    ingredients: { flour: 1, strawberry: 1, sugar: 1, butter: 1 },
    steps: [ { kind: 'plate', label: 'Slice & plate' }, { kind: 'timing', label: 'Add berry' } ],
    unlockLevel: 3, tint: '#e79aa0',
  },
  {
    id: 'lemon_cake', name: 'Lemon Cake', emoji: '🍋', category: 'food', price: 130,
    ingredients: { flour: 1, lemon: 1, sugar: 1 },
    steps: [ { kind: 'plate', label: 'Slice & plate' }, { kind: 'timing', label: 'Glaze' } ],
    unlockLevel: 3, tint: '#f4d9a0',
  },
  {
    id: 'blueberry_muffin', name: 'Blueberry Muffin', emoji: '🫐', category: 'food', price: 90,
    ingredients: { flour: 1, blueberry: 1, sugar: 1 },
    steps: [ { kind: 'plate', label: 'Warm & plate' } ],
    unlockLevel: 4, tint: '#9fb6d6',
  },
  {
    id: 'pancakes', name: 'Pancakes', emoji: '🥞', category: 'food', price: 150,
    ingredients: { flour: 1, milk: 1, butter: 1, sugar: 1 },
    steps: [ { kind: 'timing', label: 'Flip!' }, { kind: 'plate', label: 'Stack & plate' } ],
    unlockLevel: 4, tint: '#e6b56f',
  },
];

export const RECIPE_MAP: Record<string, Recipe> = Object.fromEntries(
  RECIPES.map((r) => [r.id, r]),
);
