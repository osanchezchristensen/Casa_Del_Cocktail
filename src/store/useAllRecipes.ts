import { useMemo } from 'react'
import { allRecipes } from '../data/recipes.ts'
import { useStore } from './useStore.ts'

/** Every recipe for screens: built-in plus yours. The same list until you add, edit or delete one of yours. */
export function useAllRecipes() {
  const myRecipes = useStore((s) => s.myRecipes)
  return useMemo(() => allRecipes(myRecipes), [myRecipes])
}
