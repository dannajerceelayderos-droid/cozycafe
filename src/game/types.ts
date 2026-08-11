// ============================================================
// Core domain types for Cozy Café
// ============================================================

export type Ingredient =
  | 'beans' | 'milk' | 'matcha' | 'chocolate' | 'strawberry'
  | 'sugar' | 'flour' | 'butter' | 'lemon' | 'blueberry';

export type StepKind = 'brew' | 'pour' | 'steam' | 'timing' | 'plate' | 'whisk';

export interface RecipeStep {
  kind: StepKind;
  label: string;
}

export interface Recipe {
  id: string;
  name: string;
  emoji: string;
  category: 'drink' | 'food';
  price: number;
  ingredients: Partial<Record<Ingredient, number>>;
  steps: RecipeStep[];
  unlockLevel: number;
  /** accent color used on cards for this recipe */
  tint: string;
}

export type Personality =
  | 'quiet' | 'studious' | 'sweet' | 'rushed' | 'influencer' | 'cheerful' | 'sleepy';

export interface CustomerDef {
  id: string;
  name: string;
  title: string;
  personality: Personality;
  favorite: string;        // recipe id
  skin: string;            // face/skin tone
  hair: string;
  shirt: string;
  spending: number;        // tip multiplier
  patience: number;        // seconds base
  lines: {
    enter: string[];
    order: string[];
    happy: string[];
    meh: string[];
  };
  unlockRep: number;
}

export type Weather = 'sunny' | 'rainy' | 'cloudy' | 'festival' | 'evening';

export interface GameEvent {
  id: string;
  name: string;
  emoji: string;
  desc: string;
}

export interface Upgrade {
  id: string;
  name: string;
  emoji: string;
  desc: string;
  levels: { cost: number; label: string }[];
}

export interface Achievement {
  id: string;
  name: string;
  emoji: string;
  desc: string;
}

export interface ThemeOption {
  id: string;
  name: string;
  cost: number;
  wall: string;
  floor: string;
  accent: string;
}

export interface DecorOption {
  id: string;
  name: string;
  emoji: string;
  cost: number;
}
