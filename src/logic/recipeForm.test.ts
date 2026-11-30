import { describe, expect, test } from 'vitest'
import { checkRecipeForm, formFromRecipe, parseAmount, type IngredientRow, type RecipeForm } from './recipeForm.ts'

const row = (ingredientId: string, amount: string, unit: IngredientRow['unit'] = 'oz', extra: Partial<IngredientRow> = {}): IngredientRow => ({
  key: `${ingredientId}-${amount}`,
  ingredientId,
  amount,
  unit,
  optional: false,
  garnish: false,
  ...extra,
})

// A made-up recipe of our own; never a book recipe in tests.
const form = (changes: Partial<RecipeForm> = {}): RecipeForm => ({
  name: ' Porch Swing ',
  glass: 'highball',
  method: 'built',
  sourceType: 'mine',
  bookId: '',
  newTitle: '',
  newAuthor: '',
  page: '',
  ingredients: [row('london-dry-gin', '1½'), row('soda-water', '', 'top')],
  steps: [{ key: 's1', text: ' Build over ice. ' }, { key: 's2', text: '  ' }],
  ...changes,
})

describe('amounts', () => {
  test.each([
    ['2', 2],
    ['0.5', 0.5],
    ['.5', 0.5],
    ['1,5', 1.5],
    ['½', 0.5],
    ['1½', 1.5],
    ['1 ½', 1.5],
    ['3/4', 0.75],
    ['1 1/2', 1.5],
    ['1/3', 0.33],
  ])('"%s" is %d', (text, n) => {
    expect(parseAmount(text)).toBe(n)
  })

  test.each(['', '0', 'a splash', '1/0', '-1', '2 oz'])('"%s" is not an amount', (text) => {
    expect(parseAmount(text)).toBeNull()
  })
})

test('a good form becomes a trimmed recipe; "top" is saved as 1 and empty steps are dropped', () => {
  const result = checkRecipeForm(form(), [])
  expect(result).toEqual({
    ok: true,
    recipe: {
      name: 'Porch Swing',
      glass: 'highball',
      method: 'built',
      ingredients: [
        { ingredientId: 'london-dry-gin', amount: 1.5, unit: 'oz' },
        { ingredientId: 'soda-water', amount: 1, unit: 'top' },
      ],
      steps: ['Build over ice.'],
      tags: [],
      source: { type: 'mine' },
    },
  })
})

test('a recipe with only non-alcoholic ingredients gets the non-alcoholic tag', () => {
  const result = checkRecipeForm(form({ ingredients: [row('lime-juice', '1'), row('soda-water', '', 'top')] }), [])
  expect(result.ok && result.recipe.tags).toEqual(['non-alcoholic'])
})

test('Optional and Garnish are kept on the ingredient', () => {
  const result = checkRecipeForm(form({ ingredients: [row('london-dry-gin', '2'), row('mint', '1', 'piece', { garnish: true, optional: true })] }), [])
  expect(result.ok && result.recipe.ingredients[1]).toEqual({ ingredientId: 'mint', amount: 1, unit: 'piece', optional: true, garnish: true })
})

describe('book source', () => {
  const books = [{ id: 'b1', title: '[Your Book]', author: '[Author]' }]

  test('an existing book needs only the page', () => {
    const result = checkRecipeForm(form({ sourceType: 'book', bookId: 'b1', page: '42' }), books)
    expect(result).toMatchObject({ ok: true, recipe: { source: { type: 'book', title: '[Your Book]', author: '[Author]', page: 42 } } })
    expect(result).not.toHaveProperty('newBook')
  })

  test('a new book comes back to be added', () => {
    const result = checkRecipeForm(form({ sourceType: 'book', bookId: 'new', newTitle: ' [Another Book] ', newAuthor: '[Author]', page: '7' }), books)
    expect(result).toMatchObject({ ok: true, newBook: { title: '[Another Book]', author: '[Author]' } })
  })

  test('a missing title, author or page gets a message', () => {
    const result = checkRecipeForm(form({ sourceType: 'book', bookId: 'new', newTitle: 'X', page: '0' }), books)
    expect(result).toEqual({ ok: false, errors: { book: "Add the book's title and author.", page: 'Add the page number.' } })
  })
})

describe('messages', () => {
  test('an empty form says what to fill in', () => {
    const result = checkRecipeForm(form({ name: ' ', ingredients: [row('', '')], steps: [{ key: 's1', text: '' }] }), [])
    expect(result).toEqual({
      ok: false,
      errors: { name: 'Give your recipe a name.', ingredients: 'Choose an ingredient and an amount.', steps: 'Add at least one step.' },
    })
  })

  test('a half-filled row gets its own message; blank rows are ignored', () => {
    const r1 = row('', '2')
    const r2 = row('lemon-juice', 'a splash')
    const result = checkRecipeForm(form({ ingredients: [row('london-dry-gin', '2'), r1, r2, row('', '')] }), [])
    expect(result).toEqual({ ok: false, errors: { rows: { [r1.key]: 'Choose an ingredient.', [r2.key]: 'Add an amount, like 1 or ½.' } } })
  })

  test('at least one ingredient must be required', () => {
    const result = checkRecipeForm(form({ ingredients: [row('mint', '1', 'piece', { garnish: true })] }), [])
    expect(result).toEqual({ ok: false, errors: { ingredients: "At least one ingredient can't be optional or a garnish." } })
  })
})

describe('editing: a saved recipe back into the form', () => {
  const books = [{ id: 'b1', title: '[Your Book]', author: '[Author]' }]
  const saved = (source: Parameters<typeof formFromRecipe>[0]['source']) => {
    const result = checkRecipeForm(form({ ingredients: [row('london-dry-gin', '1½'), row('lime-juice', '¾'), row('soda-water', '', 'top'), row('mint', '1', 'piece', { garnish: true })] }), books)
    if (!result.ok) throw new Error('fixture')
    return { ...result.recipe, id: 'mine-1', source }
  }

  test('saving the form again gives back the same recipe (amounts round-trip)', () => {
    const recipe = saved({ type: 'mine' })
    const { id: _id, ...withoutId } = recipe
    const again = checkRecipeForm(formFromRecipe(recipe, books), books)
    expect(again.ok && again.recipe).toEqual(withoutId)
  })

  test('amounts read the way the page shows them; top has no amount', () => {
    const f = formFromRecipe(saved({ type: 'mine' }), books)
    expect(f.ingredients.map((r) => r.amount)).toEqual(['1½', '¾', '', '1'])
    expect(f.ingredients[3].garnish).toBe(true)
  })

  test('a book picks your book, or comes in as a new book if you do not have it', () => {
    const mineBook = formFromRecipe(saved({ type: 'book', title: '[Your Book]', author: '[Author]', page: 42 }), books)
    expect(mineBook).toMatchObject({ sourceType: 'book', bookId: 'b1', page: '42', newTitle: '' })
    const other = formFromRecipe(saved({ type: 'book', title: '[Another Book]', author: '[Author]', page: 7 }), books)
    expect(other).toMatchObject({ sourceType: 'book', bookId: 'new', newTitle: '[Another Book]', newAuthor: '[Author]' })
  })
})
