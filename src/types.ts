// Data shapes from docs/prd.md section 8.

// Written as a list (not only a type) so screens and tests can loop over it.
export const INGREDIENT_CATEGORIES = [
  'spirit',
  'liqueur',
  'fortified-wine',
  'wine-beer',
  'bitters',
  'syrup',
  'juice',
  'mixer',
  'garnish',
  'other',
] as const

export type IngredientCategory = (typeof INGREDIENT_CATEGORIES)[number]

export type Ingredient = {
  id: string
  name: string
  category: IngredientCategory
  /** Family tree. null at the top of a family (rum, gin, whiskey). */
  parentId: string | null
  aliases: string[]
  alcoholic: boolean
  /** true only for ice, water, sugar and salt. Ignored when matching. */
  alwaysOnHand: boolean
  /** true = never swaps in or out, even with "Allow swaps" on (rule 8). */
  noSwap?: boolean
}

/** The allowed values, shared by the recipe data test, the backup check and the recipe form. */
export const UNITS = ['oz', 'ml', 'dash', 'barspoon', 'tsp', 'piece', 'top'] as const
export type Unit = (typeof UNITS)[number]

export type RecipeIngredient = {
  ingredientId: string
  amount: number
  unit: Unit
  // The three flags below can be left out; missing means false.
  optional?: boolean
  garnish?: boolean
  /** Matching rule 4: any member of this ingredient's family is fine. */
  anyOfFamily?: boolean
}

export const GLASSES = ['coupe', 'rocks', 'highball', 'martini', 'collins', 'flute', 'mug', 'other'] as const
export type Glass = (typeof GLASSES)[number]

export const METHODS = ['shaken', 'stirred', 'built', 'blended'] as const
export type Method = (typeof METHODS)[number]

export type RecipeSource =
  | { type: 'starter' }
  | { type: 'book'; title: string; author: string; page: number }
  /** A recipe you wrote in the app (v1.7, PRD section 18). */
  | { type: 'mine' }

/** A book you added in the recipe form, remembered for its source picker (PRD section 18). */
export type Book = { id: string; title: string; author: string }

export type Recipe = {
  id: string
  name: string
  ingredients: RecipeIngredient[]
  steps: string[]
  glass: Glass
  method: Method
  tags: string[]
  source: RecipeSource
}

export type Level = 'full' | 'half' | 'low' | 'empty'

/** One bottle on the cart. Several bottles can share an ingredientId. */
export type Bottle = {
  id: string
  ingredientId: string
  /** Optional bottle name or brand, for example "Jose Cuervo Especial Silver". */
  name?: string
  level: Level
  /** ISO date string, for example "2026-10-13T18:30:00.000Z". */
  addedAt: string
}

/** A removed bottle, kept for a future history feature. */
export type PastBottle = Bottle & {
  /** ISO date string. */
  finishedAt: string
}

export type Favorite = {
  recipeId: string
  /** ISO date string. */
  savedAt: string
}

/** One "I made this" tap on a recipe page (PRD section 8). Never changes bottle levels. */
export type MadeDrink = {
  recipeId: string
  /** ISO date string. */
  madeAt: string
}

/** The colors a drink list can have (PRD section 17): the five Atomic Garden accents. */
export const LIST_COLORS = ['amber', 'mustard', 'avocado', 'teal', 'rust'] as const
export type ListColor = (typeof LIST_COLORS)[number]

/** A drink list: your own named list of recipes, like a playlist (PRD section 16). */
export type RecipeList = {
  id: string
  /** 1 to 40 characters, trimmed. Two lists can share a name. */
  name: string
  /** Optional, up to 120 characters, trimmed. Left off when blank. */
  description?: string
  /** Optional; decoration only, never the only way to tell lists apart. */
  color?: ListColor
  /** In the order you set; each recipe at most once. */
  recipeIds: string[]
  /** ISO date string. */
  createdAt: string
}

export type Settings = {
  allowSwaps: boolean
  /** True once the first-run tour is finished or skipped (PRD section 13). */
  onboardingDone: boolean
  /** True once the visitor says they're 21 or older (PRD section 13, age gate). */
  ageConfirmed: boolean
}
