import { Check } from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router'
import MyLists from '../components/MyLists.tsx'
import RecipeRow from '../components/RecipeRow.tsx'
import RecipesHeader from '../components/RecipesHeader.tsx'
import { ALL_RECIPES } from '../data/recipes.ts'
import { splitFavorites } from '../logic/favorites.ts'
import { ownedIngredientIds } from '../logic/matching.ts'
import { useStore } from '../store/useStore.ts'
import styles from './Favorites.module.css'

/** Recipes tab, Favorites side (PRD section 16): saved recipes split into ready and missing. */
function Favorites() {
  const favorites = useStore((s) => s.favorites)
  const bottles = useStore((s) => s.bottles)
  const allowSwaps = useStore((s) => s.settings.allowSwaps)
  const listCount = useStore((s) => s.lists.length)
  const owned = useMemo(() => ownedIngredientIds(bottles), [bottles])
  const { ready, missing } = useMemo(
    () => splitFavorites(favorites, ALL_RECIPES, owned, allowSwaps),
    [favorites, owned, allowSwaps],
  )
  const total = ready.length + missing.length

  return (
    <>
      <RecipesHeader
        subtitle={`${total} ${total === 1 ? 'favorite' : 'favorites'} · ${listCount} ${listCount === 1 ? 'list' : 'lists'}`}
      />
      {total === 0 && (
        <p className={styles.empty}>
          Tap the heart on any recipe to save it here. Find one in <Link to="/recipes">All recipes</Link>.
        </p>
      )}

      {ready.length > 0 && (
        <>
          <h2 className={`${styles.section} ${styles.readyHead}`}>
            <Check size={16} strokeWidth={2.6} aria-hidden />
            Ready to make · {ready.length}
          </h2>
          <ul className={styles.list}>
            {ready.map((m) => (
              <RecipeRow key={m.recipe.id} {...m} />
            ))}
          </ul>
        </>
      )}

      {missing.length > 0 && (
        <>
          <h2 className={styles.section}>Missing something · {missing.length}</h2>
          <ul className={styles.list}>
            {missing.map((m) => (
              <RecipeRow key={m.recipe.id} {...m} />
            ))}
          </ul>
        </>
      )}

      <MyLists owned={owned} />
    </>
  )
}

export default Favorites
