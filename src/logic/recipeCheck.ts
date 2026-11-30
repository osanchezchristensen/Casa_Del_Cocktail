// The strict check for a recipe you wrote in the app (PRD section 18), used when importing a backup.
// Same rules as the recipe data test (src/data/recipes.test.ts). No React here.
import data from '../data/ingredients.json'
import { GLASSES, METHODS, UNITS, type Ingredient, type Recipe, type RecipeIngredient, type RecipeSource } from '../types.ts'

const ingredientsById = new Map((data as Ingredient[]).map((i) => [i.id, i]))

type Obj = Record<string, unknown>
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v)
const isText = (v: unknown, max: number): v is string => typeof v === 'string' && v.trim().length > 0 && v.length <= max
const isFlag = (v: unknown) => v === undefined || typeof v === 'boolean'

function cleanSource(v: unknown): RecipeSource | null {
  if (!isObj(v)) return null
  if (v.type === 'mine') return { type: 'mine' }
  const page = v.page
  if (v.type === 'book' && isText(v.title, 120) && isText(v.author, 120) && Number.isInteger(page) && (page as number) > 0) {
    return { type: 'book', title: v.title.trim(), author: v.author.trim(), page: page as number }
  }
  return null
}

function cleanIngredient(v: unknown): RecipeIngredient | null {
  if (!isObj(v) || typeof v.ingredientId !== 'string' || !ingredientsById.has(v.ingredientId)) return null
  if (typeof v.amount !== 'number' || !(v.amount > 0) || !(UNITS as readonly unknown[]).includes(v.unit)) return null
  if (!isFlag(v.optional) || !isFlag(v.garnish) || !isFlag(v.anyOfFamily)) return null
  return {
    ingredientId: v.ingredientId,
    amount: v.amount,
    unit: v.unit as RecipeIngredient['unit'],
    ...(v.optional ? { optional: true } : {}),
    ...(v.garnish ? { garnish: true } : {}),
    ...(v.anyOfFamily ? { anyOfFamily: true } : {}),
  }
}

/** True when every ingredient is non-alcoholic, which is when a recipe gets the non-alcoholic tag. */
export const allNonAlcoholic = (ingredients: RecipeIngredient[]) =>
  ingredients.every((ri) => ingredientsById.get(ri.ingredientId)?.alcoholic === false)

/**
 * A clean copy of one of your recipes, or null if anything is wrong. Only known fields are copied,
 * so nothing extra from a file reaches the store.
 */
export function cleanMyRecipe(v: unknown): Recipe | null {
  if (!isObj(v) || typeof v.id !== 'string' || !v.id.startsWith('mine-') || !isText(v.name, 60)) return null
  if (!(GLASSES as readonly unknown[]).includes(v.glass) || !(METHODS as readonly unknown[]).includes(v.method)) return null
  const source = cleanSource(v.source)
  if (!source || !Array.isArray(v.ingredients) || !Array.isArray(v.steps) || !Array.isArray(v.tags)) return null

  const ingredients = v.ingredients.map(cleanIngredient)
  if (ingredients.length === 0 || ingredients.some((ri) => !ri)) return null
  const clean = ingredients as RecipeIngredient[]
  if (!clean.some((ri) => !ri.optional && !ri.garnish)) return null

  if (v.steps.length === 0 || !v.steps.every((s) => isText(s, 500))) return null
  if (!v.tags.every((t) => typeof t === 'string')) return null
  const tags = v.tags as string[]
  // The Non-alcoholic filter trusts this tag, so it must never be wrong (PRD section 14).
  if (tags.includes('non-alcoholic') && !allNonAlcoholic(clean)) return null

  return {
    id: v.id,
    name: v.name.trim(),
    glass: v.glass as Recipe['glass'],
    method: v.method as Recipe['method'],
    ingredients: clean,
    steps: (v.steps as string[]).map((s) => s.trim()),
    tags,
    source,
  }
}
