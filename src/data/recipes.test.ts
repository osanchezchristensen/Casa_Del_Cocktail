// Data check over every loaded recipe: the starter set plus any private book files.
// Rules only; book content never goes in tracked files.
import { expect, test } from 'vitest'
import { GLASSES, METHODS, UNITS } from '../types.ts'
import ingredients from './ingredients.json'
import { BUILT_IN_RECIPES } from './recipes.ts'

const ingredientIds = new Set(ingredients.map((i) => i.id))
// JSON loaded by import.meta.glob isn't type-checked, so glass, method and units are checked here.

test('recipe ids are unique across the starter set and book files', () => {
  const ids = BUILT_IN_RECIPES.map((r) => r.id)
  expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([])
})

test('every recipe ingredient uses an id from ingredients.json', () => {
  for (const r of BUILT_IN_RECIPES) {
    for (const ri of r.ingredients) expect(ingredientIds, `${r.id}: ${ri.ingredientId}`).toContain(ri.ingredientId)
  }
})

test('every book recipe has a title, an author and a page', () => {
  for (const r of BUILT_IN_RECIPES) {
    if (r.source.type !== 'book') {
      expect(r.source, r.id).toEqual({ type: 'starter' })
      continue
    }
    expect(r.source.title, r.id).toBeTruthy()
    expect(r.source.author, r.id).toBeTruthy()
    expect(Number.isInteger(r.source.page) && r.source.page > 0, `${r.id}: page`).toBe(true)
  }
})

test('glass, method and units are allowed values', () => {
  for (const r of BUILT_IN_RECIPES) {
    expect(GLASSES, `${r.id}: glass`).toContain(r.glass)
    expect(METHODS, `${r.id}: method`).toContain(r.method)
    for (const ri of r.ingredients) {
      expect(UNITS, `${r.id}: ${ri.ingredientId} unit`).toContain(ri.unit)
      expect(ri.amount, `${r.id}: ${ri.ingredientId} amount`).toBeGreaterThan(0)
    }
  }
})

test('every recipe has at least one required ingredient and one step', () => {
  for (const r of BUILT_IN_RECIPES) {
    expect(r.ingredients.some((ri) => !ri.garnish && !ri.optional), r.id).toBe(true)
    expect(r.steps.length, r.id).toBeGreaterThan(0)
  }
})

// PRD section 14: the tag is what the Non-alcoholic filter trusts, so it must never be wrong.
test('a recipe tagged non-alcoholic uses no alcoholic ingredient', () => {
  const alcoholic = new Set(ingredients.filter((i) => i.alcoholic).map((i) => i.id))
  const tagged = BUILT_IN_RECIPES.filter((r) => r.tags.includes('non-alcoholic'))
  expect(tagged.length).toBeGreaterThanOrEqual(10)
  for (const r of tagged) {
    for (const ri of r.ingredients) expect(alcoholic.has(ri.ingredientId), `${r.id}: ${ri.ingredientId}`).toBe(false)
  }
})

test('your recipes join the built-in ones and show up in Make Now and Unlock (PRD section 18)', async () => {
  const { allRecipes } = await import('./recipes.ts')
  const { makeableRecipes, unlockSuggestions } = await import('../logic/matching.ts')
  // A made-up recipe of our own; never a book recipe in tests.
  const mine = {
    id: 'mine-1',
    name: 'Porch Swing',
    glass: 'highball',
    method: 'built',
    ingredients: [{ ingredientId: 'elderflower-liqueur', amount: 1, unit: 'oz' }],
    steps: ['Build over ice.'],
    tags: [],
    source: { type: 'mine' },
  } as const
  const recipes = allRecipes([mine as never])
  expect(recipes.at(-1)?.id).toBe('mine-1')
  expect(recipes.length).toBe(BUILT_IN_RECIPES.length + 1)
  expect(makeableRecipes(recipes, new Set(['elderflower-liqueur'])).map((m) => m.recipe.id)).toContain('mine-1')
  const unlock = unlockSuggestions(new Set(), recipes).find((s) => s.ingredientId === 'elderflower-liqueur')
  expect(unlock?.recipes.map((r) => r.id)).toContain('mine-1')
})
