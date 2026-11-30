// Export and import of the saved data (PRD section 8, "Export file"). No React here.
import { cleanMyRecipe } from './recipeCheck.ts'
import { LIST_COLORS, type Book, type Bottle, type Favorite, type ListColor, type MadeDrink, type PastBottle, type Recipe, type RecipeList, type Settings } from '../types.ts'

/** Keep in step with the store's persist version in src/store/useStore.ts. */
export const BACKUP_VERSION = 6

export type BackupData = {
  bottles: Bottle[]
  pastBottles: PastBottle[]
  favorites: Favorite[]
  madeDrinks: MadeDrink[]
  lists: RecipeList[]
  myRecipes: Recipe[]
  books: Book[]
  settings: Settings
}
export type Backup = BackupData & { app: 'casa-del-cocktail'; version: number; exportedAt: string }

export function buildBackup(data: BackupData, now = new Date()): Backup {
  return {
    app: 'casa-del-cocktail',
    version: BACKUP_VERSION,
    exportedAt: now.toISOString(),
    bottles: data.bottles,
    pastBottles: data.pastBottles,
    favorites: data.favorites,
    madeDrinks: data.madeDrinks,
    lists: data.lists,
    myRecipes: data.myRecipes,
    books: data.books,
    settings: data.settings,
  }
}

type Obj = Record<string, unknown>
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v)
const isStr = (v: unknown): v is string => typeof v === 'string'
const LEVELS: unknown[] = ['full', 'half', 'low', 'empty']

const isBottle = (v: unknown): v is Obj =>
  isObj(v) &&
  isStr(v.id) &&
  isStr(v.ingredientId) &&
  (v.name === undefined || isStr(v.name)) &&
  LEVELS.includes(v.level) &&
  isStr(v.addedAt)
const isPastBottle = (v: unknown): v is Obj => isBottle(v) && isStr(v.finishedAt)
const isFavorite = (v: unknown): v is Obj => isObj(v) && isStr(v.recipeId) && isStr(v.savedAt)
const isMadeDrink = (v: unknown): v is Obj => isObj(v) && isStr(v.recipeId) && isStr(v.madeAt)
const isList = (v: unknown): v is Obj =>
  isObj(v) &&
  isStr(v.id) &&
  isStr(v.name) &&
  v.name.trim().length > 0 &&
  v.name.length <= 40 &&
  (v.description === undefined || (isStr(v.description) && v.description.length <= 120)) &&
  (v.color === undefined || (LIST_COLORS as readonly unknown[]).includes(v.color)) &&
  Array.isArray(v.recipeIds) &&
  v.recipeIds.every(isStr) &&
  isStr(v.createdAt)

const isBook = (v: unknown): v is Obj =>
  isObj(v) && isStr(v.id) && isStr(v.title) && v.title.trim().length > 0 && isStr(v.author) && v.author.trim().length > 0

// Only known fields are copied, so anything extra in the file never reaches the store.
const toBottle = (b: Obj) =>
  ({ id: b.id, ingredientId: b.ingredientId, name: b.name, level: b.level, addedAt: b.addedAt }) as Bottle

/** Checks a backup file before it touches any data. Returns null if it isn't a valid Casa backup. */
export function parseBackup(text: string): BackupData | null {
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    return null
  }
  if (!isObj(raw) || raw.app !== 'casa-del-cocktail') return null
  if (typeof raw.version !== 'number' || raw.version < 1 || raw.version > BACKUP_VERSION) return null

  const { bottles, pastBottles, favorites, settings } = raw
  // Files before version 4 have no made-drinks log.
  const madeDrinks = raw.version < 4 ? [] : raw.madeDrinks
  // Files before version 5 have no drink lists.
  const lists = raw.version < 5 ? [] : raw.lists
  // Files before version 6 have no recipes or books of your own.
  const myRecipesRaw = raw.version < 6 ? [] : raw.myRecipes
  const books = raw.version < 6 ? [] : raw.books
  if (!Array.isArray(bottles) || !bottles.every(isBottle)) return null
  if (!Array.isArray(pastBottles) || !pastBottles.every(isPastBottle)) return null
  if (!Array.isArray(favorites) || !favorites.every(isFavorite)) return null
  if (!Array.isArray(madeDrinks) || !madeDrinks.every(isMadeDrink)) return null
  if (!Array.isArray(lists) || !lists.every(isList)) return null
  if (!Array.isArray(books) || !books.every(isBook)) return null
  if (!Array.isArray(myRecipesRaw)) return null
  const myRecipes = myRecipesRaw.map(cleanMyRecipe)
  if (myRecipes.some((r) => !r)) return null
  const recipeIds = myRecipes.map((r) => r!.id)
  if (new Set(recipeIds).size !== recipeIds.length) return null
  if (!isObj(settings) || typeof settings.allowSwaps !== 'boolean') return null

  return {
    bottles: bottles.map(toBottle),
    pastBottles: pastBottles.map((b) => ({ ...toBottle(b), finishedAt: b.finishedAt as string })),
    favorites: favorites.map((f) => ({ recipeId: f.recipeId as string, savedAt: f.savedAt as string })),
    madeDrinks: madeDrinks.map((m) => ({ recipeId: m.recipeId as string, madeAt: m.madeAt as string })),
    // A repeated drink in a list is kept once.
    lists: lists.map((l) => ({
      id: l.id as string,
      name: (l.name as string).trim(),
      ...((l.description as string | undefined)?.trim() ? { description: (l.description as string).trim() } : {}),
      ...(l.color ? { color: l.color as ListColor } : {}),
      recipeIds: [...new Set(l.recipeIds as string[])],
      createdAt: l.createdAt as string,
    })),
    myRecipes: myRecipes as Recipe[],
    books: books.map((b) => ({ id: b.id as string, title: (b.title as string).trim(), author: (b.author as string).trim() })),
    // Version 1 files have no onboardingDone; someone restoring a backup isn't new, so it counts as done.
    // Import lives in Settings, behind the age gate, so whoever imports has already said yes.
    settings: { allowSwaps: settings.allowSwaps, onboardingDone: settings.onboardingDone !== false, ageConfirmed: true },
  }
}
