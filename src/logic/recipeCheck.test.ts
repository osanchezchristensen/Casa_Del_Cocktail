import { describe, expect, test } from 'vitest'
import { allNonAlcoholic, cleanMyRecipe } from './recipeCheck.ts'

// A made-up recipe of our own; never a book recipe in tests.
const good = {
  id: 'mine-1',
  name: 'Porch Swing',
  glass: 'highball',
  method: 'built',
  ingredients: [
    { ingredientId: 'london-dry-gin', amount: 1.5, unit: 'oz' },
    { ingredientId: 'lemon-juice', amount: 0.5, unit: 'oz' },
    { ingredientId: 'soda-water', amount: 1, unit: 'top' },
  ],
  steps: ['Build over ice.', 'Top with soda.'],
  tags: [],
  source: { type: 'mine' },
}

test('a good recipe comes back as a clean copy', () => {
  expect(cleanMyRecipe(good)).toEqual(good)
  expect(cleanMyRecipe({ ...good, sneaky: 'x' })).not.toHaveProperty('sneaky')
})

test('a book source needs a title, an author and a whole page number', () => {
  const book = { type: 'book', title: '[Your Book]', author: '[Author]', page: 42 }
  expect(cleanMyRecipe({ ...good, source: book })?.source).toEqual(book)
  expect(cleanMyRecipe({ ...good, source: { ...book, page: 0 } })).toBeNull()
  expect(cleanMyRecipe({ ...good, source: { ...book, page: 4.5 } })).toBeNull()
  expect(cleanMyRecipe({ ...good, source: { ...book, author: ' ' } })).toBeNull()
})

describe('anything wrong rejects the recipe', () => {
  const ing = good.ingredients[0]
  test.each([
    ['an id without mine-', { ...good, id: 'negroni' }],
    ['a blank name', { ...good, name: '  ' }],
    ['a name over 60 characters', { ...good, name: 'x'.repeat(61) }],
    ['an unknown glass', { ...good, glass: 'tiki-mug' }],
    ['an unknown method', { ...good, method: 'muddled' }],
    ['an unknown ingredient', { ...good, ingredients: [{ ...ing, ingredientId: 'unicorn-tears' }] }],
    ['an amount of 0', { ...good, ingredients: [{ ...ing, amount: 0 }] }],
    ['an unknown unit', { ...good, ingredients: [{ ...ing, unit: 'cup' }] }],
    ['no ingredients', { ...good, ingredients: [] }],
    ['only garnishes', { ...good, ingredients: [{ ...ing, garnish: true }] }],
    ['no steps', { ...good, steps: [] }],
    ['a blank step', { ...good, steps: [' '] }],
    ['a starter source', { ...good, source: { type: 'starter' } }],
    ['a wrong non-alcoholic tag', { ...good, tags: ['non-alcoholic'] }],
  ])('%s', (_, recipe) => {
    expect(cleanMyRecipe(recipe)).toBeNull()
  })
})

test('non-alcoholic means every ingredient is non-alcoholic', () => {
  expect(allNonAlcoholic([{ ingredientId: 'lime-juice', amount: 1, unit: 'oz' }])).toBe(true)
  expect(allNonAlcoholic(good.ingredients as never)).toBe(false)
})
