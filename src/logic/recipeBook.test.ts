import { expect, test } from 'vitest'
import data from '../data/recipes-starter.json'
import type { Recipe } from '../types.ts'
import { baseSpirits, matchesRecipeSearch, matchesSpirit, recipeBook, spiritFilters } from './recipeBook.ts'

const recipes = data as Recipe[]
const byId = (id: string) => recipes.find((r) => r.id === id)!

test('base spirit is the family top of each required spirit', () => {
  expect(baseSpirits(byId('negroni'))).toEqual(['gin'])
  expect(baseSpirits(byId('caipirinha'))).toEqual(['cachaca'])
  expect(baseSpirits(byId('vesper')).sort()).toEqual(['gin', 'vodka'])
})

test('a recipe with no spirit counts as Other', () => {
  expect(baseSpirits(byId('shirley-temple'))).toEqual(['other'])
})

test('spirit filters start with All spirits, end with Other, and only list families with recipes', () => {
  const filters = spiritFilters(recipes)
  expect(filters[0]).toEqual({ key: 'all', label: 'All spirits' })
  expect(filters.at(-1)).toEqual({ key: 'other', label: 'Other' })
  expect(filters.map((f) => f.key)).toContain('gin')
  expect(filters.map((f) => f.key)).not.toContain('aquavit')
  expect(spiritFilters([byId('negroni')]).map((f) => f.key)).toEqual(['all', 'gin'])
})

test('a recipe with two spirits shows under both', () => {
  expect(matchesSpirit(byId('vesper'), 'gin')).toBe(true)
  expect(matchesSpirit(byId('vesper'), 'vodka')).toBe(true)
  expect(matchesSpirit(byId('vesper'), 'rum')).toBe(false)
  expect(matchesSpirit(byId('vesper'), 'all')).toBe(true)
})

test('search finds recipes by name or ingredient, ignoring accents and case', () => {
  expect(matchesRecipeSearch(byId('negroni'), 'NEGR')).toBe(true)
  expect(matchesRecipeSearch(byId('negroni'), 'campari')).toBe(true)
  expect(matchesRecipeSearch(byId('caipirinha'), 'cachaca')).toBe(true)
  expect(matchesRecipeSearch(byId('negroni'), 'tequila')).toBe(false)
  expect(matchesRecipeSearch(byId('negroni'), '  ')).toBe(true)
})

test('the book lists every recipe A to Z, makeable or not', () => {
  const book = recipeBook(recipes, new Set())
  expect(book).toHaveLength(recipes.length)
  const names = book.map((m) => m.recipe.name)
  expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)))
  expect(book.find((m) => m.recipe.id === 'negroni')!.match.status).toBe('missing')
})
