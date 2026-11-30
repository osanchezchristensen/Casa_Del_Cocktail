import { expect, test } from 'vitest'
import data from '../data/recipes-starter.json'
import type { Recipe } from '../types.ts'
import { dayLabel, groupMadeByDay } from './made.ts'

const recipes = data as Recipe[]
// Local times, so the tests pass in any time zone.
const at = (day: number, hour: number, minute = 0) => new Date(2026, 10, day, hour, minute).toISOString()
const now = new Date(2026, 10, 30, 21, 0)
const made = (recipeId: string, madeAt: string) => ({ recipeId, madeAt })

test('days are Today, Yesterday, then a short date', () => {
  expect(dayLabel(at(30, 9), now)).toBe('Today')
  expect(dayLabel(at(29, 23, 59), now)).toBe('Yesterday')
  expect(dayLabel(at(28, 19), now)).toBe('Nov 28')
})

test('midnight splits days on the local clock', () => {
  const justAfterMidnight = new Date(2026, 10, 30, 0, 1)
  expect(dayLabel(at(30, 0, 0), justAfterMidnight)).toBe('Today')
  expect(dayLabel(at(29, 23, 59), justAfterMidnight)).toBe('Yesterday')
})

test('a day in another year shows the year, so the same date never merges', () => {
  expect(dayLabel(new Date(2025, 10, 28, 19).toISOString(), now)).toBe('Nov 28, 2025')
  const log = [made('negroni', new Date(2025, 10, 28, 19).toISOString()), made('daiquiri', at(28, 19))]
  expect(groupMadeByDay(log, recipes, now).map((d) => d.label)).toEqual(['Nov 28', 'Nov 28, 2025'])
})

test('Yesterday works across a month boundary', () => {
  expect(dayLabel(new Date(2026, 10, 30, 22).toISOString(), new Date(2026, 11, 1, 8))).toBe('Yesterday')
})

test('the log is grouped by day, newest day and newest drink first', () => {
  const log = [
    made('negroni', at(29, 22, 5)),
    made('margarita', at(28, 19, 2)),
    made('old-fashioned', at(30, 20, 15)),
    made('daiquiri', at(30, 21, 40)),
    made('paloma', at(28, 19, 30)),
  ]
  const days = groupMadeByDay(log, recipes, now)
  expect(days.map((d) => d.label)).toEqual(['Today', 'Yesterday', 'Nov 28'])
  expect(days.map((d) => d.entries.map((e) => e.recipeId))).toEqual([
    ['daiquiri', 'old-fashioned'],
    ['negroni'],
    ['paloma', 'margarita'],
  ])
})

test('entries whose recipe is gone are skipped', () => {
  const log = [made('negroni', at(29, 22)), made('gone', at(30, 20))]
  const days = groupMadeByDay(log, recipes, now)
  expect(days.map((d) => d.label)).toEqual(['Yesterday'])
  expect(days[0].entries[0].recipe.name).toBe('Negroni')
  expect(groupMadeByDay([], recipes, now)).toEqual([])
})
