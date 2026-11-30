// The "I made this" log, grouped for the Drinks I've made screen (PRD section 17). No React here.
import type { MadeDrink, Recipe } from '../types.ts'
import { shortDate } from './cart.ts'

export type MadeEntry = MadeDrink & { recipe: Recipe }
export type MadeDay = { label: string; entries: MadeEntry[] }

// The local calendar day, so days follow the device's own clock and time zone.
const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`

/** "Today", "Yesterday", a short date like "Nov 28", or "Nov 28, 2025" for another year (so days never merge). */
export function dayLabel(iso: string, now = new Date()): string {
  const date = new Date(iso)
  const key = dayKey(date)
  if (key === dayKey(now)) return 'Today'
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1)
  if (key === dayKey(yesterday)) return 'Yesterday'
  if (date.getFullYear() !== now.getFullYear()) {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }
  return shortDate(iso)
}

/** Newest first, grouped by day. Entries whose recipe is no longer in the app are left out. */
export function groupMadeByDay(made: MadeDrink[], recipes: Recipe[], now = new Date()): MadeDay[] {
  const byId = new Map(recipes.map((r) => [r.id, r]))
  const days: MadeDay[] = []
  for (const m of [...made].sort((a, b) => b.madeAt.localeCompare(a.madeAt))) {
    const recipe = byId.get(m.recipeId)
    if (!recipe) continue
    const label = dayLabel(m.madeAt, now)
    let day = days.at(-1)
    if (day?.label !== label) {
      day = { label, entries: [] }
      days.push(day)
    }
    day.entries.push({ ...m, recipe })
  }
  return days
}
