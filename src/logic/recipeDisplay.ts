// How a recipe's amounts are written on screen. No React here.
import type { Recipe, RecipeSource, Unit } from '../types.ts'
import { ingredientName } from './cart.ts'
import type { Swap } from './matching.ts'

/**
 * Keeps a list of names from running on: up to `keep` in full, then "+N more"
 * ("bourbon, cinnamon schnapps +2 more"). The count matters, so no plain CSS ellipsis.
 * Recipe cards keep one name, so cards in a list stay a similar height; elsewhere two.
 */
export function summarizeNames(names: string[], keep = 2): string {
  if (names.length <= keep) return names.join(', ')
  // A non-breaking space keeps "+2 more" on one line in narrow cards.
  return `${names.slice(0, keep).join(', ')} +${names.length - keep}\u00a0more`
}

const sourceKey = (s: RecipeSource) => (s.type === 'book' ? `book:${s.title}` : s.type)

/**
 * The Make Now source buttons: All, Starter set, then one per book. Empty when there are
 * no book recipes, because "Starter set" would then be the same as "All".
 */
export function sourceFilters(recipes: Recipe[]): { key: string; label: string }[] {
  const books = [...new Set(recipes.flatMap((r) => (r.source.type === 'book' ? [r.source.title] : [])))]
  if (books.length === 0) return []
  return [
    { key: 'all', label: 'All' },
    { key: 'starter', label: 'Starter set' },
    ...books.map((title) => ({ key: `book:${title}`, label: title })),
  ]
}

/** The Non-alcoholic filter on Make Now (PRD section 14): the tag decides, and a data test keeps it honest. */
export const isNonAlcoholic = (recipe: Recipe) => recipe.tags.includes('non-alcoholic')

export const matchesSource = (recipe: Recipe, key: string) => key === 'all' || sourceKey(recipe.source) === key

export const sourceLabel = (s: RecipeSource) =>
  s.type === 'starter' ? 'Casa starter set' : s.type === 'mine' ? 'My recipe' : `From ${s.title}, p. ${s.page}`

/** The short form on recipe cards, so a long book title doesn't wrap: "Book, p. 13". The recipe page shows the full one. */
export const cardSourceLabel = (s: RecipeSource) =>
  s.type === 'starter' ? 'Casa starter set' : s.type === 'mine' ? 'My recipe' : `Book, p. ${s.page}`

// "Dark rum" reads better mid-sentence as "dark rum".
export const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1)

/** "aged rum for white rum +1 more" on recipe cards: one swap in full, then the count. */
export const swapText = (swaps: Swap[]) =>
  summarizeNames(swaps.map((s) => `${lowerFirst(ingredientName(s.used))} for ${lowerFirst(ingredientName(s.needed))}`), 1)

const FRACTIONS: Record<number, string> = { 0.25: '¼', 0.5: '½', 0.75: '¾' }

function numberText(n: number): string {
  const whole = Math.floor(n)
  const fraction = FRACTIONS[n - whole]
  if (n === whole) return String(whole)
  if (!fraction) return String(n)
  return (whole ? String(whole) : '') + fraction
}

/** 0.75 oz → "¾ oz", 2 dash → "2 dashes", 1 piece → "1", top → "Top". */
export function formatAmount(amount: number, unit: Unit): string {
  if (unit === 'top') return 'Top'
  const n = numberText(amount)
  if (unit === 'piece') return n
  const plural = amount > 1
  const word = unit === 'dash' ? (plural ? 'dashes' : 'dash') : unit === 'barspoon' && plural ? 'barspoons' : unit
  return `${n} ${word}`
}
