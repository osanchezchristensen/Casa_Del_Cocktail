import { beforeEach, describe, expect, test } from 'vitest'
import ingredients from '../data/ingredients.json'
import { SAMPLE_CART } from '../data/sampleCart.ts'
import { buildBackup, parseBackup } from '../logic/backup.ts'
import type { Recipe } from '../types.ts'
import { migrateSaved, useStore } from './useStore.ts'

const store = () => useStore.getState()

beforeEach(() => {
  useStore.setState({ bottles: [], pastBottles: [] })
  store().addBottles([{ ingredientId: 'bourbon', name: 'Bulleit' }, { ingredientId: 'campari' }])
})

const bulleit = () => store().bottles.find((b) => b.name === 'Bulleit')!

// A made-up recipe of our own; never a book recipe in tests.
const porchSwing: Omit<Recipe, 'id'> = {
  name: 'Porch Swing',
  glass: 'highball',
  method: 'built',
  ingredients: [{ ingredientId: 'london-dry-gin', amount: 1.5, unit: 'oz' }],
  steps: ['Build over ice.'],
  tags: [],
  source: { type: 'mine' },
}

test('Allow swaps can be switched on and off', () => {
  store().setAllowSwaps(true)
  expect(store().settings.allowSwaps).toBe(true)
  store().setAllowSwaps(false)
  expect(store().settings.allowSwaps).toBe(false)
})

test('toggling a favorite saves it once, and again removes it', () => {
  useStore.setState({ favorites: [] })
  store().toggleFavorite('daiquiri')
  expect(store().favorites).toHaveLength(1)
  expect(store().favorites[0].recipeId).toBe('daiquiri')
  expect(store().favorites[0].savedAt).toBeTruthy()
  store().toggleFavorite('daiquiri')
  expect(store().favorites).toEqual([])
})

test('a removed bottle can be added again from Past bottles and stays in the history', () => {
  const { id } = bulleit()
  store().removeBottle(id)
  const [past] = store().pastBottles
  expect(past.finishedAt).toBeTruthy()

  // What the Add again button does (PRD section 14).
  store().addBottles([{ ingredientId: past.ingredientId, name: past.name }])
  const again = bulleit()
  expect(again.id).not.toBe(id)
  expect(again.level).toBe('full')
  expect(store().pastBottles.map((b) => b.id)).toEqual([id])
})

test('restoring a backup replaces bottles, past bottles, favorites and settings', () => {
  const bottle = { id: 'r1', ingredientId: 'gin', level: 'half', addedAt: '2026-10-01T00:00:00.000Z' } as const
  store().restoreBackup({
    bottles: [bottle],
    pastBottles: [],
    favorites: [{ recipeId: 'negroni', savedAt: '2026-10-02T00:00:00.000Z' }],
    madeDrinks: [{ recipeId: 'daiquiri', madeAt: '2026-10-03T00:00:00.000Z' }],
    lists: [{ id: 'l1', name: 'Date night', recipeIds: ['negroni', 'daiquiri'], createdAt: '2026-11-30T00:00:00.000Z' }],
    myRecipes: [],
    books: [],
    settings: { allowSwaps: true, onboardingDone: true, ageConfirmed: true },
  })
  expect(store().lists.map((l) => l.name)).toEqual(['Date night'])
  expect(store().bottles).toEqual([bottle])
  expect(store().pastBottles).toEqual([])
  expect(store().favorites.map((f) => f.recipeId)).toEqual(['negroni'])
  expect(store().madeDrinks.map((m) => m.recipeId)).toEqual(['daiquiri'])
  expect(store().settings.allowSwaps).toBe(true)
})

test('export, wipe, import: everything comes back (PRD v1 check)', () => {
  store().removeBottle(bulleit().id)
  store().toggleFavorite('negroni')
  store().setAllowSwaps(true)
  store().confirmAge()
  store().logMade('negroni')
  useStore.setState({ lists: [] })
  store().createList('Date night', 'negroni')
  useStore.setState({ myRecipes: [], books: [] })
  store().addBook('[Your Book]', '[Author]')
  store().addRecipe(porchSwing)
  const { bottles, pastBottles, favorites, madeDrinks, lists, myRecipes, books, settings } = store()
  const before = { bottles, pastBottles, favorites, madeDrinks, lists, myRecipes, books, settings }
  const file = JSON.stringify(buildBackup(before))

  useStore.setState({ bottles: [], pastBottles: [], favorites: [], madeDrinks: [], lists: [], myRecipes: [], books: [], settings: { allowSwaps: false, onboardingDone: false, ageConfirmed: false } })
  store().restoreBackup(parseBackup(file)!)

  const { bottles: b, pastBottles: p, favorites: f, madeDrinks: m, lists: l, myRecipes: r, books: k, settings: s } = store()
  expect({ bottles: b, pastBottles: p, favorites: f, madeDrinks: m, lists: l, myRecipes: r, books: k, settings: s }).toEqual(before)
})

test('the sample cart replaces the bottles, uses known ingredients and shows every level', () => {
  store().loadSampleCart()
  const bottles = store().bottles
  expect(bottles).toHaveLength(SAMPLE_CART.length)
  const known = new Set(ingredients.map((i) => i.id))
  expect(bottles.filter((b) => !known.has(b.ingredientId))).toEqual([])
  expect(new Set(bottles.map((b) => b.level))).toEqual(new Set(['full', 'half', 'low', 'empty']))
})

test('new bottles start at Full', () => {
  expect(store().bottles.map((b) => b.level)).toEqual(['full', 'full'])
})

test('changing the level only touches that bottle', () => {
  store().updateBottle(bulleit().id, { level: 'low' })
  expect(store().bottles.map((b) => b.level)).toEqual(['low', 'full'])
  expect(bulleit().name).toBe('Bulleit')
})

test('a blank name is dropped; leaving name out keeps it', () => {
  const id = bulleit().id
  store().updateBottle(id, { level: 'half' })
  expect(store().bottles[0].name).toBe('Bulleit')
  store().updateBottle(id, { name: '   ' })
  expect(store().bottles[0].name).toBeUndefined()
})

test('removing moves the bottle to past bottles with a finishedAt date', () => {
  const { id } = bulleit()
  store().removeBottle(id)
  expect(store().bottles.map((b) => b.ingredientId)).toEqual(['campari'])
  expect(store().pastBottles).toHaveLength(1)
  expect(store().pastBottles[0]).toMatchObject({ id, name: 'Bulleit' })
  expect(store().pastBottles[0].finishedAt).toBeTruthy()
})

test('undo puts the bottle back as it was, without finishedAt', () => {
  const before = bulleit()
  store().updateBottle(before.id, { level: 'low' })
  store().removeBottle(before.id)
  store().undoRemove(before.id)
  expect(store().pastBottles).toEqual([])
  expect(bulleit()).toEqual({ ...before, level: 'low' })
})

describe('the tour setting (PRD section 13)', () => {
  const v1Save = (bottles: unknown[], favorites: unknown[]) => ({
    bottles,
    pastBottles: [],
    favorites,
    settings: { allowSwaps: true },
  })

  test('a v1 save with bottles skips the tour and keeps its other settings', () => {
    const migrated = migrateSaved(v1Save([{ id: 'x' }], []), 1)
    expect(migrated.settings).toEqual({ allowSwaps: true, onboardingDone: true, ageConfirmed: false })
  })

  test('a v1 save with only favorites skips the tour', () => {
    expect(migrateSaved(v1Save([], [{ recipeId: 'negroni' }]), 1).settings.onboardingDone).toBe(true)
  })

  test('an empty v1 save sees the tour', () => {
    expect(migrateSaved(v1Save([], []), 1).settings.onboardingDone).toBe(false)
  })

  test('finishOnboarding marks the tour as done', () => {
    useStore.setState({ settings: { allowSwaps: false, onboardingDone: false, ageConfirmed: false } })
    store().finishOnboarding()
    expect(store().settings.onboardingDone).toBe(true)
  })
})

describe('the age gate (PRD section 13)', () => {
  test('a v2 save is asked the age question once, and keeps its tour setting', () => {
    const v2Save = { bottles: [], pastBottles: [], favorites: [], settings: { allowSwaps: false, onboardingDone: true } }
    expect(migrateSaved(v2Save, 2).settings).toEqual({ allowSwaps: false, onboardingDone: true, ageConfirmed: false })
  })

  test('confirmAge saves the answer', () => {
    useStore.setState({ settings: { allowSwaps: false, onboardingDone: true, ageConfirmed: false } })
    store().confirmAge()
    expect(store().settings.ageConfirmed).toBe(true)
  })
})

describe('I made this (PRD section 8)', () => {
  test('logMade adds an entry each time and leaves bottles alone', () => {
    useStore.setState({ madeDrinks: [] })
    const bottlesBefore = store().bottles
    store().logMade('daiquiri')
    store().logMade('daiquiri')
    expect(store().madeDrinks.map((m) => m.recipeId)).toEqual(['daiquiri', 'daiquiri'])
    expect(store().madeDrinks[0].madeAt).toBeTruthy()
    expect(store().bottles).toBe(bottlesBefore)
  })

  test('a v3 save starts with an empty made-drinks log', () => {
    const v3Save = { bottles: [], pastBottles: [], favorites: [], settings: { allowSwaps: false, onboardingDone: true, ageConfirmed: true } }
    expect(migrateSaved(v3Save, 3).madeDrinks).toEqual([])
  })
})

describe('drink lists (PRD section 16)', () => {
  beforeEach(() => useStore.setState({ lists: [], favorites: [] }))
  const list = () => store().lists[0]
  const makeList = (...recipeIds: string[]) => {
    const id = store().createList('Date night')!
    recipeIds.forEach((r) => store().addToList(id, r))
    return id
  }

  test('a new list is trimmed, starts with the recipe if given, and returns its id', () => {
    const id = store().createList('  Summer patio  ', 'mojito')
    expect(list()).toMatchObject({ id, name: 'Summer patio', recipeIds: ['mojito'] })
    expect(list().createdAt).toBeTruthy()
  })

  test('a blank name makes no list; a long one is cut to 40 characters', () => {
    expect(store().createList('   ')).toBeNull()
    expect(store().lists).toEqual([])
    store().createList('x'.repeat(50))
    expect(list().name).toHaveLength(40)
  })

  test('rename changes the name; a blank name is ignored', () => {
    const id = makeList()
    store().updateList(id, { name: ' Patio ' })
    expect(list().name).toBe('Patio')
    store().updateList(id, { name: '  ' })
    expect(list().name).toBe('Patio')
  })

  test('a description is trimmed and cut to 120 characters; blank removes it; leaving it out keeps it', () => {
    const id = makeList()
    store().updateList(id, { name: 'Date night', description: '  Low and slow.  ' })
    expect(list().description).toBe('Low and slow.')
    store().updateList(id, { name: 'Date nite' })
    expect(list().description).toBe('Low and slow.')
    store().updateList(id, { description: 'x'.repeat(150) })
    expect(list().description).toHaveLength(120)
    store().updateList(id, { description: '   ' })
    expect(list()).not.toHaveProperty('description')
  })

  test('drinks go to the bottom, only once per list', () => {
    makeList('negroni', 'daiquiri', 'negroni')
    expect(list().recipeIds).toEqual(['negroni', 'daiquiri'])
  })

  test('removing a drink, then undo, puts it back in its spot', () => {
    const id = makeList('negroni', 'daiquiri', 'mojito')
    store().removeFromList(id, 'daiquiri')
    expect(list().recipeIds).toEqual(['negroni', 'mojito'])
    store().addToList(id, 'daiquiri', 1)
    expect(list().recipeIds).toEqual(['negroni', 'daiquiri', 'mojito'])
  })

  test('moving up and down swaps neighbours and stops at the ends', () => {
    const id = makeList('negroni', 'daiquiri', 'mojito')
    store().moveInList(id, 'mojito', -1)
    expect(list().recipeIds).toEqual(['negroni', 'mojito', 'daiquiri'])
    store().moveInList(id, 'negroni', -1)
    store().moveInList(id, 'daiquiri', 1)
    expect(list().recipeIds).toEqual(['negroni', 'mojito', 'daiquiri'])
  })

  test('changes only touch the chosen list', () => {
    const a = makeList('negroni')
    const b = store().createList('Patio', 'negroni')!
    store().removeFromList(a, 'negroni')
    expect(store().lists.find((l) => l.id === b)!.recipeIds).toEqual(['negroni'])
  })

  test('deleting a list keeps favorites and the other lists', () => {
    store().toggleFavorite('negroni')
    const a = makeList('negroni')
    store().createList('Patio')
    store().deleteList(a)
    expect(store().lists.map((l) => l.name)).toEqual(['Patio'])
    expect(store().favorites.map((f) => f.recipeId)).toEqual(['negroni'])
  })

  test('a v4 save gets an empty lists field', () => {
    const v4 = { bottles: [], pastBottles: [], favorites: [], madeDrinks: [], settings: { allowSwaps: false, onboardingDone: true, ageConfirmed: true } }
    expect(migrateSaved(v4, 4).lists).toEqual([])
  })
})

describe('the made-drinks log (PRD section 17)', () => {
  const entry = (recipeId: string, madeAt: string) => ({ recipeId, madeAt })
  const log = [entry('negroni', '2026-11-28T20:00:00.000Z'), entry('daiquiri', '2026-11-29T20:00:00.000Z'), entry('negroni', '2026-11-30T20:00:00.000Z')]
  beforeEach(() => useStore.setState({ madeDrinks: log }))

  test('removing takes off only that entry and leaves bottles alone', () => {
    const before = store().bottles
    store().removeMade(log[2])
    expect(store().madeDrinks).toEqual(log.slice(0, 2))
    expect(store().bottles).toBe(before)
  })

  test('undo puts the entry back in its place in time', () => {
    store().removeMade(log[1])
    store().restoreMade(log[1])
    expect(store().madeDrinks).toEqual(log)
  })
})

describe('list colors (PRD section 17)', () => {
  beforeEach(() => useStore.setState({ lists: [] }))
  const list = () => store().lists[0]

  test('a color can be set, changed and cleared; leaving it out keeps it', () => {
    const id = store().createList('Date night')!
    expect(list()).not.toHaveProperty('color')
    store().updateList(id, { color: 'teal' })
    expect(list().color).toBe('teal')
    store().updateList(id, { name: 'Date nite' })
    expect(list().color).toBe('teal')
    store().updateList(id, { color: 'rust' })
    expect(list().color).toBe('rust')
    store().updateList(id, { color: undefined })
    expect(list()).not.toHaveProperty('color')
  })
})

describe('your recipes and books (PRD section 18)', () => {
  beforeEach(() => useStore.setState({ myRecipes: [], books: [], favorites: [], lists: [] }))

  test('a new recipe gets a mine- id; editing keeps the id', () => {
    const id = store().addRecipe(porchSwing)
    expect(id.startsWith('mine-')).toBe(true)
    store().updateRecipe(id, { ...porchSwing, name: 'Porch Swing No. 2' })
    expect(store().myRecipes).toEqual([{ ...porchSwing, name: 'Porch Swing No. 2', id }])
  })

  test('deleting takes the recipe off favorites and lists, and leaves the log alone', () => {
    const id = store().addRecipe(porchSwing)
    store().toggleFavorite(id)
    store().toggleFavorite('negroni')
    store().createList('Patio', id)
    useStore.setState({ madeDrinks: [{ recipeId: id, madeAt: '2026-11-30T20:00:00.000Z' }] })
    store().deleteRecipe(id)
    expect(store().myRecipes).toEqual([])
    expect(store().favorites.map((f) => f.recipeId)).toEqual(['negroni'])
    expect(store().lists[0].recipeIds).toEqual([])
    expect(store().madeDrinks).toHaveLength(1)
  })

  test('adding the same book twice returns the one you have', () => {
    const a = store().addBook(' [Your Book] ', '[Author]')
    const b = store().addBook('[your book]', '[author] ')
    expect(b).toBe(a)
    expect(store().books).toEqual([{ id: a, title: '[Your Book]', author: '[Author]' }])
  })

  test('a v5 save gets no recipes or books of its own', () => {
    const v5 = { bottles: [], pastBottles: [], favorites: [], madeDrinks: [], lists: [], settings: { allowSwaps: false, onboardingDone: true, ageConfirmed: true } }
    const migrated = migrateSaved(v5, 5)
    expect(migrated.myRecipes).toEqual([])
    expect(migrated.books).toEqual([])
  })
})
