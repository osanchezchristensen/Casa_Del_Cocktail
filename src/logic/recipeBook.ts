// The Recipe Book on the Recipes screen (PRD section 16). No React here.
import type { Ingredient, Recipe } from '../types.ts'
import data from '../data/ingredients.json'
import { familyTop, ingredientName } from './cart.ts'
import { matchRecipe, type MakeableRecipe } from './matching.ts'
import { normalize } from './search.ts'

const ingredientsById = new Map((data as Ingredient[]).map((i) => [i.id, i]))

/** The family tops of a recipe's required spirits ("gin", "rum"), or ["other"] when it has none. */
export function baseSpirits(recipe: Recipe): string[] {
  const tops = recipe.ingredients
    .filter((ri) => !ri.garnish && !ri.optional && ingredientsById.get(ri.ingredientId)?.category === 'spirit')
    .map((ri) => familyTop(ri.ingredientId))
  return tops.length > 0 ? [...new Set(tops)] : ['other']
}

/** The base spirit buttons: All spirits, one per family that has recipes (A to Z), then Other. */
export function spiritFilters(recipes: Recipe[]): { key: string; label: string }[] {
  const keys = new Set(recipes.flatMap(baseSpirits))
  const spirits = [...keys]
    .filter((k) => k !== 'other')
    .map((key) => ({ key, label: ingredientName(key) }))
    .sort((a, b) => a.label.localeCompare(b.label))
  return [
    { key: 'all', label: 'All spirits' },
    ...spirits,
    ...(keys.has('other') ? [{ key: 'other', label: 'Other' }] : []),
  ]
}

export const matchesSpirit = (recipe: Recipe, key: string) => key === 'all' || baseSpirits(recipe).includes(key)

/** Search by recipe name or any ingredient name, accent-insensitive. An empty query matches everything. */
export function matchesRecipeSearch(recipe: Recipe, query: string): boolean {
  const q = normalize(query.trim())
  if (!q) return true
  return [recipe.name, ...recipe.ingredients.map((ri) => ingredientName(ri.ingredientId))].some((text) =>
    normalize(text).includes(q),
  )
}

/** Every recipe with its match, A to Z. */
export function recipeBook(recipes: Recipe[], owned: Set<string>, allowSwaps = false): MakeableRecipe[] {
  return recipes
    .map((recipe) => ({ recipe, match: matchRecipe(recipe, owned, allowSwaps) }))
    .sort((a, b) => a.recipe.name.localeCompare(b.recipe.name))
}
