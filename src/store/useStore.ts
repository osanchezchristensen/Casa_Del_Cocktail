// The app's saved data (PRD section 8), kept in localStorage by persist.
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { SAMPLE_CART } from '../data/sampleCart.ts'
import type { BackupData } from '../logic/backup.ts'
import type { Book, Bottle, Favorite, Level, ListColor, MadeDrink, PastBottle, Recipe, RecipeList, Settings } from '../types.ts'

type State = {
  bottles: Bottle[]
  pastBottles: PastBottle[]
  favorites: Favorite[]
  madeDrinks: MadeDrink[]
  lists: RecipeList[]
  /** Recipes you wrote in the app (PRD section 18). */
  myRecipes: Recipe[]
  /** Books you added in the recipe form. */
  books: Book[]
  settings: Settings
  /** Each pick becomes a new bottle at Full. A blank name is left off. */
  addBottles: (picks: { ingredientId: string; name?: string }[]) => void
  /** Change a bottle's level and/or name. A blank name removes it. */
  updateBottle: (id: string, changes: { level?: Level; name?: string }) => void
  /** Moves the bottle to pastBottles with a finishedAt date; never deletes it. */
  removeBottle: (id: string) => void
  /** Moves a removed bottle back onto the cart, as it was. */
  undoRemove: (id: string) => void
  setAllowSwaps: (on: boolean) => void
  /** Marks the first-run tour as done, so it isn't shown again. */
  finishOnboarding: () => void
  /** Saves the "21 or older" answer, so the age question isn't asked again. */
  confirmAge: () => void
  /** Saves the recipe as a favorite, or removes it if it already is one. */
  toggleFavorite: (recipeId: string) => void
  /** Logs one "I made this" tap. Bottle levels stay as they are. */
  logMade: (recipeId: string) => void
  /** Takes one entry off the log (the one with this recipe and moment). */
  removeMade: (entry: MadeDrink) => void
  /** Undo for removeMade: puts the entry back in time order. */
  restoreMade: (entry: MadeDrink) => void
  /** Makes a drink list, with the recipe already in it if one is given. Returns its id, or null for a blank name. */
  createList: (name: string, recipeId?: string) => string | null
  /** Changes the name, description and/or color. A blank name is ignored; a blank description or no color removes it. */
  updateList: (id: string, changes: { name?: string; description?: string; color?: ListColor }) => void
  /** Only the list goes; the recipes and favorites don't change. */
  deleteList: (id: string) => void
  /** Adds the recipe at the bottom, or at position `at` (used by Undo). Never adds it twice. */
  addToList: (listId: string, recipeId: string, at?: number) => void
  removeFromList: (listId: string, recipeId: string) => void
  /** One spot up (-1) or down (+1). Does nothing at the ends. */
  moveInList: (listId: string, recipeId: string, step: -1 | 1) => void
  /** Saves a new recipe of yours with a fresh `mine-` id, and returns the id. */
  addRecipe: (recipe: Omit<Recipe, 'id'>) => string
  /** Replaces one of your recipes, keeping its id so favorites, lists and the log still find it. */
  updateRecipe: (id: string, recipe: Omit<Recipe, 'id'>) => void
  /** Deletes one of your recipes and takes it off favorites and lists. The made-drinks log keeps its entries. */
  deleteRecipe: (id: string) => void
  /** Remembers a book (trimmed) and returns its id; the same title and author returns the book you already have. */
  addBook: (title: string, author: string) => string
  /** Replaces everything with a checked backup (see src/logic/backup.ts). */
  restoreBackup: (data: BackupData) => void
  /** Fills the cart with the demo bottles in src/data/sampleCart.ts. */
  loadSampleCart: () => void
}

const newBottle = (ingredientId: string, level: Level, name?: string): Bottle => ({
  id: crypto.randomUUID(),
  ingredientId,
  name: name?.trim() || undefined,
  level,
  addedAt: new Date().toISOString(),
})

/** List names are trimmed and at most 40 characters (PRD section 16). Empty means "no name". */
export const cleanListName = (name: string) => name.trim().slice(0, 40).trim()

/** List descriptions are optional, trimmed and at most 120 characters. Blank means none. */
export const cleanListDescription = (text: string) => text.trim().slice(0, 120).trim() || undefined

/**
 * Upgrades data saved by an older version.
 * v1 had no onboardingDone: anyone with bottles or favorites skips the tour.
 * v2 had no ageConfirmed: everyone is asked once.
 * v3 had no madeDrinks: the log starts empty.
 * v4 had no lists: you start with none.
 * v5 had no recipes or books of your own: you start with none.
 */
export function migrateSaved(saved: unknown, version: number) {
  const s = saved as Pick<State, 'bottles' | 'favorites' | 'madeDrinks' | 'lists' | 'myRecipes' | 'books' | 'settings'>
  if (version < 2) {
    s.settings = { ...s.settings, onboardingDone: (s.bottles?.length ?? 0) > 0 || (s.favorites?.length ?? 0) > 0 }
  }
  if (version < 3) {
    s.settings = { ...s.settings, ageConfirmed: false }
  }
  if (version < 4) {
    s.madeDrinks = []
  }
  if (version < 5) {
    s.lists = []
  }
  if (version < 6) {
    s.myRecipes = []
    s.books = []
  }
  return s as State
}

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      bottles: [],
      pastBottles: [],
      favorites: [],
      madeDrinks: [],
      lists: [],
      myRecipes: [],
      books: [],
      settings: { allowSwaps: false, onboardingDone: false, ageConfirmed: false },
      restoreBackup: ({ bottles, pastBottles, favorites, madeDrinks, lists, myRecipes, books, settings }) =>
        set({ bottles, pastBottles, favorites, madeDrinks, lists, myRecipes, books, settings }),
      addRecipe: (recipe) => {
        const id = `mine-${crypto.randomUUID()}`
        set((s) => ({ myRecipes: [...s.myRecipes, { ...recipe, id }] }))
        return id
      },
      updateRecipe: (id, recipe) =>
        set((s) => ({ myRecipes: s.myRecipes.map((r) => (r.id === id ? { ...recipe, id } : r)) })),
      deleteRecipe: (id) =>
        set((s) => ({
          myRecipes: s.myRecipes.filter((r) => r.id !== id),
          favorites: s.favorites.filter((f) => f.recipeId !== id),
          lists: s.lists.map((l) => (l.recipeIds.includes(id) ? { ...l, recipeIds: l.recipeIds.filter((r) => r !== id) } : l)),
        })),
      addBook: (title, author) => {
        const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase()
        const existing = get().books.find((b) => same(b.title, title) && same(b.author, author))
        if (existing) return existing.id
        const book = { id: crypto.randomUUID(), title: title.trim(), author: author.trim() }
        set((s) => ({ books: [...s.books, book] }))
        return book.id
      },
      loadSampleCart: () => set({ bottles: SAMPLE_CART.map((b) => newBottle(b.ingredientId, b.level, b.name)) }),
      toggleFavorite: (recipeId) =>
        set((s) => ({
          favorites: s.favorites.some((f) => f.recipeId === recipeId)
            ? s.favorites.filter((f) => f.recipeId !== recipeId)
            : [...s.favorites, { recipeId, savedAt: new Date().toISOString() }],
        })),
      logMade: (recipeId) =>
        set((s) => ({ madeDrinks: [...s.madeDrinks, { recipeId, madeAt: new Date().toISOString() }] })),
      removeMade: ({ recipeId, madeAt }) =>
        set((s) => ({ madeDrinks: s.madeDrinks.filter((m) => !(m.recipeId === recipeId && m.madeAt === madeAt)) })),
      restoreMade: (entry) =>
        set((s) => ({
          madeDrinks: [...s.madeDrinks, { recipeId: entry.recipeId, madeAt: entry.madeAt }].sort((a, b) =>
            a.madeAt.localeCompare(b.madeAt),
          ),
        })),
      createList: (name, recipeId) => {
        const clean = cleanListName(name)
        if (!clean) return null
        const list = { id: crypto.randomUUID(), name: clean, recipeIds: recipeId ? [recipeId] : [], createdAt: new Date().toISOString() }
        set({ lists: [...get().lists, list] })
        return list.id
      },
      updateList: (id, changes) =>
        set((s) => ({
          lists: s.lists.map((l) => {
            if (l.id !== id) return l
            const next = { ...l, name: cleanListName(changes.name ?? '') || l.name }
            if ('description' in changes) {
              const description = cleanListDescription(changes.description ?? '')
              if (description) next.description = description
              else delete next.description
            }
            if ('color' in changes) {
              if (changes.color) next.color = changes.color
              else delete next.color
            }
            return next
          }),
        })),
      deleteList: (id) => set((s) => ({ lists: s.lists.filter((l) => l.id !== id) })),
      addToList: (listId, recipeId, at) =>
        set((s) => ({
          lists: s.lists.map((l) => {
            if (l.id !== listId || l.recipeIds.includes(recipeId)) return l
            const recipeIds = [...l.recipeIds]
            recipeIds.splice(at ?? recipeIds.length, 0, recipeId)
            return { ...l, recipeIds }
          }),
        })),
      removeFromList: (listId, recipeId) =>
        set((s) => ({
          lists: s.lists.map((l) => (l.id === listId ? { ...l, recipeIds: l.recipeIds.filter((r) => r !== recipeId) } : l)),
        })),
      moveInList: (listId, recipeId, step) =>
        set((s) => ({
          lists: s.lists.map((l) => {
            const from = l.recipeIds.indexOf(recipeId)
            const to = from + step
            if (l.id !== listId || from === -1 || to < 0 || to >= l.recipeIds.length) return l
            const recipeIds = [...l.recipeIds]
            ;[recipeIds[from], recipeIds[to]] = [recipeIds[to], recipeIds[from]]
            return { ...l, recipeIds }
          }),
        })),
      setAllowSwaps: (on) => set((s) => ({ settings: { ...s.settings, allowSwaps: on } })),
      finishOnboarding: () => set((s) => ({ settings: { ...s.settings, onboardingDone: true } })),
      confirmAge: () => set((s) => ({ settings: { ...s.settings, ageConfirmed: true } })),
      addBottles: (picks) =>
        set((s) => ({
          bottles: [...s.bottles, ...picks.map((p) => newBottle(p.ingredientId, 'full', p.name))],
        })),
      updateBottle: (id, changes) =>
        set((s) => ({
          bottles: s.bottles.map((b) =>
            b.id !== id
              ? b
              : {
                  ...b,
                  level: changes.level ?? b.level,
                  name: 'name' in changes ? changes.name?.trim() || undefined : b.name,
                },
          ),
        })),
      removeBottle: (id) =>
        set((s) => {
          const bottle = s.bottles.find((b) => b.id === id)
          if (!bottle) return {}
          return {
            bottles: s.bottles.filter((b) => b.id !== id),
            pastBottles: [...s.pastBottles, { ...bottle, finishedAt: new Date().toISOString() }],
          }
        }),
      undoRemove: (id) =>
        set((s) => {
          const past = s.pastBottles.find((b) => b.id === id)
          if (!past) return {}
          const { id: bottleId, ingredientId, name, level, addedAt } = past
          return {
            pastBottles: s.pastBottles.filter((b) => b.id !== id),
            bottles: [...s.bottles, { id: bottleId, ingredientId, name, level, addedAt }],
          }
        }),
    }),
    // Bump version (and add a migrate function) whenever the saved shape changes.
    { name: 'casa-del-cocktail', version: 6, migrate: migrateSaved },
  ),
)
