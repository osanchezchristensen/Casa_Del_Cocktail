import { expect, test } from 'vitest'
import type { Recipe } from '../types.ts'
import { cardSourceLabel, formatAmount, isNonAlcoholic, matchesSource, sourceFilters, sourceLabel, summarizeNames } from './recipeDisplay.ts'

const withSource = (source: Recipe['source']) => ({ id: 'x', name: 'X', ingredients: [], steps: [], glass: 'rocks', method: 'built', tags: [], source }) as Recipe
const starter = withSource({ type: 'starter' })
const book = withSource({ type: 'book', title: 'Test Book', author: 'A', page: 1 })

test('name lists show two names in full, then "+N more"', () => {
  expect(summarizeNames([])).toBe('')
  expect(summarizeNames(['bourbon'])).toBe('bourbon')
  expect(summarizeNames(['bourbon', 'lime juice'])).toBe('bourbon, lime juice')
  expect(summarizeNames(['bourbon', 'cinnamon schnapps', 'stout', 'vanilla ice cream'])).toBe(
    'bourbon, cinnamon schnapps +2\u00a0more',
  )
})

test('recipe cards keep one name, then "+N more"', () => {
  expect(summarizeNames(['bourbon'], 1)).toBe('bourbon')
  expect(summarizeNames(['bourbon', 'lime juice'], 1)).toBe('bourbon +1\u00a0more')
  expect(summarizeNames(['cinnamon schnapps', 'vanilla ice cream', 'stout'], 1)).toBe('cinnamon schnapps +2\u00a0more')
})

test('cards show a short source; the recipe page shows the full one', () => {
  expect(cardSourceLabel(starter.source)).toBe('Casa starter set')
  expect(cardSourceLabel(book.source)).toBe('Book, p. 1')
  expect(sourceLabel(book.source)).toBe('From Test Book, p. 1')
  expect(sourceLabel({ type: 'mine' })).toBe('My recipe')
  expect(cardSourceLabel({ type: 'mine' })).toBe('My recipe')
})

test('source buttons appear only when there is a book, one per book title', () => {
  expect(sourceFilters([starter, starter])).toEqual([])
  expect(sourceFilters([starter, book, book]).map((f) => f.label)).toEqual(['All', 'Starter set', 'Test Book'])
  const mine = withSource({ type: 'mine' })
  expect(sourceFilters([starter, mine]).map((f) => f.label)).toEqual(['All', 'Starter set', 'My recipes'])
  expect(sourceFilters([starter, mine, book]).map((f) => f.key)).toEqual(['all', 'starter', 'mine', 'book:Test Book'])
  expect(matchesSource(mine, 'mine')).toBe(true)
  expect(matchesSource(starter, 'mine')).toBe(false)
})

test('a source filter keeps only that source; All keeps everything', () => {
  expect(matchesSource(starter, 'all')).toBe(true)
  expect(matchesSource(starter, 'starter')).toBe(true)
  expect(matchesSource(book, 'starter')).toBe(false)
  expect(matchesSource(book, 'book:Test Book')).toBe(true)
  expect(matchesSource(starter, 'book:Test Book')).toBe(false)
})

test('amounts use fractions and the right unit words', () => {
  expect(formatAmount(2, 'oz')).toBe('2 oz')
  expect(formatAmount(0.75, 'oz')).toBe('¾ oz')
  expect(formatAmount(1.5, 'oz')).toBe('1½ oz')
  expect(formatAmount(0.25, 'oz')).toBe('¼ oz')
  expect(formatAmount(1, 'dash')).toBe('1 dash')
  expect(formatAmount(2, 'dash')).toBe('2 dashes')
  expect(formatAmount(1, 'barspoon')).toBe('1 barspoon')
  expect(formatAmount(1, 'tsp')).toBe('1 tsp')
  expect(formatAmount(8, 'piece')).toBe('8')
  expect(formatAmount(4, 'top')).toBe('Top')
})

test('only recipes tagged non-alcoholic pass the Non-alcoholic filter', () => {
  expect(isNonAlcoholic({ ...starter, tags: ['non-alcoholic', 'refreshing'] })).toBe(true)
  expect(isNonAlcoholic({ ...starter, tags: ['classic'] })).toBe(false)
})
