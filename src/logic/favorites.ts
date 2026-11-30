// Splits saved recipes (favorites or a drink list) by whether you can make them now. No React here.
import type { Favorite, Recipe } from '../types.ts'
import { matchRecipe, type MakeableRecipe } from './matching.ts'

/** Ready and missing, each in the order given. An id whose recipe no longer exists is left out. */
export function splitRecipeIds(
  ids: string[],
  recipes: Recipe[],
  owned: Set<string>,
  allowSwaps = false,
): { ready: MakeableRecipe[]; missing: MakeableRecipe[] } {
  const ready: MakeableRecipe[] = []
  const missing: MakeableRecipe[] = []
  for (const id of ids) {
    const recipe = recipes.find((r) => r.id === id)
    if (!recipe) continue
    const match = matchRecipe(recipe, owned, allowSwaps)
    ;(match.status === 'missing' ? missing : ready).push({ recipe, match })
  }
  return { ready, missing }
}

/** Newest saved first. A favorite whose recipe no longer exists is left out. */
export function splitFavorites(favorites: Favorite[], recipes: Recipe[], owned: Set<string>, allowSwaps = false) {
  const newestFirst = [...favorites].sort((a, b) => b.savedAt.localeCompare(a.savedAt))
  return splitRecipeIds(newestFirst.map((f) => f.recipeId), recipes, owned, allowSwaps)
}
