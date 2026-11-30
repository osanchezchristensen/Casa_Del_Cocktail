import { Check, ChevronLeft } from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router'
import HeaderBlob from '../components/HeaderBlob.tsx'
import RecipeRow from '../components/RecipeRow.tsx'
import { splitFavorites } from '../logic/favorites.ts'
import { ownedIngredientIds } from '../logic/matching.ts'
import { useStore } from '../store/useStore.ts'
import { useAllRecipes } from '../store/useAllRecipes.ts'
import styles from './Favorites.module.css'
import page from './ListPage.module.css'

/** Your hearted drinks, opened from the pinned Favorites row on Saved (PRD section 16). Newest saved first. */
function Favorites() {
  const recipes = useAllRecipes()
  const favorites = useStore((s) => s.favorites)
  const bottles = useStore((s) => s.bottles)
  const allowSwaps = useStore((s) => s.settings.allowSwaps)
  const { ready, missing } = useMemo(
    () => splitFavorites(favorites, recipes, ownedIngredientIds(bottles), allowSwaps),
    [recipes, favorites, bottles, allowSwaps],
  )
  const total = ready.length + missing.length

  return (
    <>
      <HeaderBlob variant="favorites" />
      <div className={page.topRow}>
        <Link to="/recipes/saved" className={page.back}>
          <ChevronLeft size={20} aria-hidden />
          Saved
        </Link>
      </div>
      <h1 className={page.title}>Favorites</h1>
      {total === 0 ? (
        <p className={page.sub}>
          Tap the heart on any recipe to save it here. Find one in <Link to="/recipes">All recipes</Link>.
        </p>
      ) : (
        <p className={page.sub}>
          {total} {total === 1 ? 'drink' : 'drinks'} · {ready.length} ready to make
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
    </>
  )
}

export default Favorites
