// The recipe form's checks (PRD section 18): turns what you typed into a recipe, or friendly messages. No React here.
import type { Book, Glass, Method, Recipe, RecipeIngredient, RecipeSource, Unit } from '../types.ts'
import { allNonAlcoholic, cleanMyRecipe } from './recipeCheck.ts'
import { amountText } from './recipeDisplay.ts'

export type IngredientRow = { key: string; ingredientId: string; amount: string; unit: Unit; optional: boolean; garnish: boolean }
export type StepRow = { key: string; text: string }

/** Everything as typed, so the boxes can hold half-finished text. */
export type RecipeForm = {
  name: string
  glass: Glass
  method: Method
  sourceType: 'mine' | 'book'
  /** A book id, or 'new' for New book. */
  bookId: string
  newTitle: string
  newAuthor: string
  page: string
  ingredients: IngredientRow[]
  steps: StepRow[]
}

export type FormErrors = {
  name?: string
  book?: string
  page?: string
  /** About the ingredients as a whole. */
  ingredients?: string
  /** About one row, by its key. */
  rows?: Record<string, string>
  steps?: string
}

export type FormResult =
  | { ok: true; recipe: Omit<Recipe, 'id'>; newBook?: { title: string; author: string } }
  | { ok: false; errors: FormErrors }

const FRACTIONS: Record<string, number> = { '½': 0.5, '¼': 0.25, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3, '⅛': 0.125 }

/** "2", "0.5", ".5", "½", "1½", "1 ½", "3/4", "1 1/2" → a number above 0; anything else → null. */
export function parseAmount(text: string): number | null {
  const t = text.trim().replace(',', '.')
  let n: number | null = null
  let m: RegExpMatchArray | null
  if ((m = t.match(/^(\d+)?\s*([½¼¾⅓⅔⅛])$/))) n = Number(m[1] ?? 0) + FRACTIONS[m[2]]
  else if ((m = t.match(/^(?:(\d+)\s+)?(\d+)\/(\d+)$/))) n = Number(m[3]) === 0 ? null : Number(m[1] ?? 0) + Number(m[2]) / Number(m[3])
  else if (/^\d*\.?\d+$/.test(t)) n = Number(t)
  // Two decimals is plenty for a drink; it also keeps ⅓ tidy.
  return n !== null && n > 0 ? Math.round(n * 100) / 100 : null
}

const isBlankRow = (r: IngredientRow) => !r.ingredientId && !r.amount.trim()

/** Checks the form. Blank ingredient rows and empty steps are ignored, not errors. */
export function checkRecipeForm(form: RecipeForm, books: Book[]): FormResult {
  const errors: FormErrors = {}
  const name = form.name.trim()
  if (!name) errors.name = 'Give your recipe a name.'

  let source: RecipeSource = { type: 'mine' }
  let newBook: { title: string; author: string } | undefined
  if (form.sourceType === 'book') {
    const existing = books.find((b) => b.id === form.bookId)
    const title = existing?.title ?? form.newTitle.trim()
    const author = existing?.author ?? form.newAuthor.trim()
    if (!title || !author) errors.book = "Add the book's title and author."
    else if (!existing) newBook = { title, author }
    const page = Number(form.page.trim())
    if (!Number.isInteger(page) || page < 1) errors.page = 'Add the page number.'
    source = { type: 'book', title, author, page }
  }

  const rows: Record<string, string> = {}
  const ingredients: RecipeIngredient[] = []
  for (const r of form.ingredients.filter((r) => !isBlankRow(r))) {
    // "Top" has no amount box; it's saved as 1 and shown as "Top", like the starter set.
    const amount = r.unit === 'top' ? 1 : parseAmount(r.amount)
    if (!r.ingredientId) rows[r.key] = 'Choose an ingredient.'
    else if (amount === null) rows[r.key] = 'Add an amount, like 1 or ½.'
    else {
      ingredients.push({
        ingredientId: r.ingredientId,
        amount,
        unit: r.unit,
        ...(r.optional ? { optional: true } : {}),
        ...(r.garnish ? { garnish: true } : {}),
      })
    }
  }
  if (Object.keys(rows).length > 0) errors.rows = rows
  else if (ingredients.length === 0) errors.ingredients = 'Choose an ingredient and an amount.'
  else if (!ingredients.some((ri) => !ri.optional && !ri.garnish)) {
    errors.ingredients = "At least one ingredient can't be optional or a garnish."
  }

  const steps = form.steps.map((s) => s.text.trim()).filter(Boolean)
  if (steps.length === 0) errors.steps = 'Add at least one step.'

  if (Object.keys(errors).length > 0) return { ok: false, errors }
  const recipe = {
    name,
    glass: form.glass,
    method: form.method,
    ingredients,
    steps,
    tags: allNonAlcoholic(ingredients) ? ['non-alcoholic'] : [],
    source,
  }
  // The form must never make a recipe a backup import would reject.
  if (!cleanMyRecipe({ ...recipe, id: 'mine-check' })) return { ok: false, errors: { ingredients: 'Something in this recipe looks off. Check it and try again.' } }
  return newBook ? { ok: true, recipe, newBook } : { ok: true, recipe }
}

/**
 * One of your recipes back as form text, for Edit. Amounts read the way the page shows them ("1½").
 * A book picks your matching book, or comes in as a new book if it isn't in your list (an imported backup).
 */
export function formFromRecipe(recipe: Recipe, books: Book[]): RecipeForm {
  const source = recipe.source
  const book = source.type === 'book' ? books.find((b) => b.title === source.title && b.author === source.author) : undefined
  return {
    name: recipe.name,
    glass: recipe.glass,
    method: recipe.method,
    sourceType: source.type === 'book' ? 'book' : 'mine',
    bookId: book?.id ?? (source.type === 'book' ? 'new' : (books[0]?.id ?? 'new')),
    newTitle: source.type === 'book' && !book ? source.title : '',
    newAuthor: source.type === 'book' && !book ? source.author : '',
    page: source.type === 'book' ? String(source.page) : '',
    ingredients: recipe.ingredients.map((ri, i) => ({
      key: `i${i}`,
      ingredientId: ri.ingredientId,
      amount: ri.unit === 'top' ? '' : amountText(ri.amount),
      unit: ri.unit,
      optional: !!ri.optional,
      garnish: !!ri.garnish,
    })),
    steps: recipe.steps.map((text, i) => ({ key: `s${i}`, text })),
  }
}
