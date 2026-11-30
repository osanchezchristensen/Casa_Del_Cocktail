import { describe, expect, test } from 'vitest'
import { buildBackup, parseBackup, type BackupData } from './backup.ts'

const data: BackupData = {
  bottles: [
    { id: 'b1', ingredientId: 'bourbon', name: 'Bulleit', level: 'half', addedAt: '2026-10-20T00:00:00.000Z' },
    { id: 'b2', ingredientId: 'campari', level: 'low', addedAt: '2026-10-21T00:00:00.000Z' },
  ],
  pastBottles: [
    {
      id: 'b0',
      ingredientId: 'white-rum',
      level: 'empty',
      addedAt: '2026-10-01T00:00:00.000Z',
      finishedAt: '2026-10-19T00:00:00.000Z',
    },
  ],
  favorites: [{ recipeId: 'negroni', savedAt: '2026-10-22T00:00:00.000Z' }],
  madeDrinks: [{ recipeId: 'daiquiri', madeAt: '2026-10-23T00:00:00.000Z' }],
  lists: [{ id: 'l1', name: 'Date night', recipeIds: ['negroni', 'daiquiri'], createdAt: '2026-11-30T00:00:00.000Z' }],
  myRecipes: [
  {
    id: 'mine-1',
    name: 'Porch Swing',
    glass: 'highball',
    method: 'built',
    ingredients: [{ ingredientId: 'london-dry-gin', amount: 1.5, unit: 'oz' }],
    steps: ['Build over ice.'],
    tags: [],
    source: { type: 'mine' },
  },
  ],
  books: [{ id: 'b1', title: '[Your Book]', author: '[Author]' }],
  settings: { allowSwaps: true, onboardingDone: true, ageConfirmed: true },
}

const fileFor = (changes: object) => JSON.stringify({ ...buildBackup(data), ...changes })

test('export then import gives back exactly what went in', () => {
  const text = JSON.stringify(buildBackup(data, new Date('2026-10-25T12:00:00Z')))
  expect(parseBackup(text)).toEqual(data)
})

test('the export has the app name, version and date', () => {
  const backup = buildBackup(data, new Date('2026-10-25T12:00:00Z'))
  expect(backup).toMatchObject({ app: 'casa-del-cocktail', version: 6, exportedAt: '2026-10-25T12:00:00.000Z' })
})

test('extra fields in the file are dropped', () => {
  const bottles = [{ ...data.bottles[0], sneaky: 'x' }]
  expect(parseBackup(fileFor({ bottles }))?.bottles[0]).not.toHaveProperty('sneaky')
})

describe('invalid files are rejected', () => {
  test.each([
    ['broken JSON', '{ not json'],
    ['another app', fileFor({ app: 'other-app' })],
    ['a newer version', fileFor({ version: 7 })],
    ['no version', fileFor({ version: undefined })],
    ['bottles missing', fileFor({ bottles: undefined })],
    ['a bad level', fileFor({ bottles: [{ ...data.bottles[0], level: 'half-ish' }] })],
    ['a bottle without an id', fileFor({ bottles: [{ ...data.bottles[0], id: undefined }] })],
    ['a past bottle without finishedAt', fileFor({ pastBottles: [data.bottles[0]] })],
    ['a bad favorite', fileFor({ favorites: [{ recipeId: 3 }] })],
    ['made drinks missing', fileFor({ madeDrinks: undefined })],
    ['a made drink without madeAt', fileFor({ madeDrinks: [{ recipeId: 'daiquiri' }] })],
    ['lists missing', fileFor({ lists: undefined })],
    ['a list with a blank name', fileFor({ lists: [{ ...data.lists[0], name: '   ' }] })],
    ['a list name over 40 characters', fileFor({ lists: [{ ...data.lists[0], name: 'x'.repeat(41) }] })],
    ['a list with a bad recipe id', fileFor({ lists: [{ ...data.lists[0], recipeIds: ['negroni', 7] }] })],
    ['a list description over 120 characters', fileFor({ lists: [{ ...data.lists[0], description: 'x'.repeat(121) }] })],
    ['a list description that is not text', fileFor({ lists: [{ ...data.lists[0], description: 5 }] })],
    ['a list with an unknown color', fileFor({ lists: [{ ...data.lists[0], color: 'purple' }] })],
    ['a list without createdAt', fileFor({ lists: [{ ...data.lists[0], createdAt: undefined }] })],
    ['my recipes missing', fileFor({ myRecipes: undefined })],
    ['a bad recipe of mine', fileFor({ myRecipes: [{ ...data.myRecipes[0], glass: 'tiki-mug' }] })],
    ['two recipes with the same id', fileFor({ myRecipes: [data.myRecipes[0], data.myRecipes[0]] })],
    ['a book without an author', fileFor({ books: [{ id: 'b2', title: 'X', author: ' ' }] })],
    ['settings missing', fileFor({ settings: undefined })],
    ['a plain list', '[]'],
  ])('%s', (_, text) => {
    expect(parseBackup(text)).toBeNull()
  })
})

describe('onboardingDone (PRD section 13)', () => {
  test('a version 1 backup has no onboardingDone and imports as done', () => {
    const text = fileFor({ version: 1, settings: { allowSwaps: false } })
    expect(parseBackup(text)?.settings).toEqual({ allowSwaps: false, onboardingDone: true, ageConfirmed: true })
  })

  test('a version 2 backup keeps its value', () => {
    const text = fileFor({ settings: { allowSwaps: false, onboardingDone: false } })
    expect(parseBackup(text)?.settings.onboardingDone).toBe(false)
  })
})

test('an imported backup counts as age confirmed (Import sits behind the age gate)', () => {
  const text = fileFor({ version: 2, settings: { allowSwaps: false, onboardingDone: true } })
  expect(parseBackup(text)?.settings.ageConfirmed).toBe(true)
})

describe('madeDrinks (I made this)', () => {
  test('a version 3 backup has no made drinks and imports with an empty log', () => {
    const text = fileFor({ version: 3, madeDrinks: undefined })
    expect(parseBackup(text)?.madeDrinks).toEqual([])
  })

  test('extra fields on a made drink are dropped', () => {
    const madeDrinks = [{ ...data.madeDrinks[0], sneaky: 'x' }]
    expect(parseBackup(fileFor({ madeDrinks }))?.madeDrinks[0]).not.toHaveProperty('sneaky')
  })
})

describe('lists (drink lists, PRD section 16)', () => {
  test('a version 4 backup has no lists and imports with none', () => {
    expect(parseBackup(fileFor({ version: 4, lists: undefined }))?.lists).toEqual([])
  })

  test('a drink repeated in a list is kept once, and extra fields are dropped', () => {
    const lists = [{ ...data.lists[0], recipeIds: ['negroni', 'daiquiri', 'negroni'], sneaky: 'x' }]
    const [list] = parseBackup(fileFor({ lists }))!.lists
    expect(list.recipeIds).toEqual(['negroni', 'daiquiri'])
    expect(list).not.toHaveProperty('sneaky')
  })
})

test('a list description comes back trimmed; a blank one is left off', () => {
  const withText = parseBackup(fileFor({ lists: [{ ...data.lists[0], description: ' Low and slow. ' }] }))!
  expect(withText.lists[0].description).toBe('Low and slow.')
  const blank = parseBackup(fileFor({ lists: [{ ...data.lists[0], description: '  ' }] }))!
  expect(blank.lists[0]).not.toHaveProperty('description')
})

test('a list color comes back; lists without one load as before', () => {
  expect(parseBackup(fileFor({ lists: [{ ...data.lists[0], color: 'teal' }] }))!.lists[0].color).toBe('teal')
  expect(parseBackup(fileFor({}))!.lists[0]).not.toHaveProperty('color')
})

test('a version 5 backup has no recipes or books of your own and imports with none', () => {
  const parsed = parseBackup(fileFor({ version: 5, myRecipes: undefined, books: undefined }))!
  expect(parsed.myRecipes).toEqual([])
  expect(parsed.books).toEqual([])
})
