// The recipes built into the app: the starter set plus private book files. Book recipes sit in the
// git-ignored src/data/private/ folder; the glob finds nothing when it is empty or missing, and the app
// works with just the starter set. Your own recipes (PRD section 18) live in the store; allRecipes joins them in.
import type { Recipe } from '../types.ts'
import starter from './recipes-starter.json'

const book = Object.values(
  import.meta.glob<Recipe[]>('./private/recipes-book-*.json', { eager: true, import: 'default' }),
).flat()

export const BUILT_IN_RECIPES: Recipe[] = [...(starter as Recipe[]), ...book]

/** Every recipe the app shows: built-in ones, then yours. */
export const allRecipes = (myRecipes: Recipe[]): Recipe[] => [...BUILT_IN_RECIPES, ...myRecipes]
