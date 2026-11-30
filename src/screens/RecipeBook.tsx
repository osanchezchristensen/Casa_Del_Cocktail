import { Check, Plus, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import RecipeRow from '../components/RecipeRow.tsx'
import RecipesHeader from '../components/RecipesHeader.tsx'
import { ownedIngredientIds } from '../logic/matching.ts'
import { matchesRecipeSearch, matchesSpirit, recipeBook, spiritFilters } from '../logic/recipeBook.ts'
import { matchesSource, sourceFilters } from '../logic/recipeDisplay.ts'
import { useStore } from '../store/useStore.ts'
import { useAllRecipes } from '../store/useAllRecipes.ts'
import styles from './RecipeBook.module.css'

/** Recipes tab, All side: every recipe in the app, makeable or not (PRD section 16). */
function RecipeBook() {
  const recipes = useAllRecipes()
  const SOURCES = useMemo(() => sourceFilters(recipes), [recipes])
  const SPIRITS = useMemo(() => spiritFilters(recipes), [recipes])
  const bottles = useStore((s) => s.bottles)
  const allowSwaps = useStore((s) => s.settings.allowSwaps)
  const [query, setQuery] = useState('')
  const [canMake, setCanMake] = useState(false)
  const [source, setSource] = useState('all')
  const [spirit, setSpirit] = useState('all')

  const book = useMemo(() => recipeBook(recipes, ownedIngredientIds(bottles), allowSwaps), [recipes, bottles, allowSwaps])
  const makeCount = book.filter((m) => m.match.status !== 'missing').length
  const shown = book.filter(
    (m) =>
      (!canMake || m.match.status !== 'missing') &&
      matchesSource(m.recipe, source) &&
      matchesSpirit(m.recipe, spirit) &&
      matchesRecipeSearch(m.recipe, query),
  )

  function clearAll() {
    setQuery('')
    setCanMake(false)
    setSource('all')
    setSpirit('all')
  }

  return (
    <>
      <RecipesHeader subtitle={`${book.length} recipes · you can make ${makeCount}`} />

      <Link to="/recipes/new" className={styles.addRecipe}>
        <Plus size={18} strokeWidth={2.4} aria-hidden />
        Add recipe
      </Link>

      <label className={styles.search}>
        <Search size={18} aria-hidden />
        <input
          type="search"
          aria-label="Search recipes"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name or ingredient"
        />
      </label>

      <div className={styles.filters} role="group" aria-label="Show">
        <button type="button" className={`${styles.filter} ${styles.toggle}`} aria-pressed={canMake} onClick={() => setCanMake(!canMake)}>
          {canMake && <Check size={16} aria-hidden />}
          Can make now
        </button>
        {SOURCES.map((f) => (
          <button key={f.key} type="button" className={styles.filter} aria-pressed={source === f.key} onClick={() => setSource(f.key)}>
            {f.label}
          </button>
        ))}
      </div>
      <hr className={styles.divider} />
      <div className={styles.filters} role="group" aria-label="Base spirit">
        {SPIRITS.map((f) => (
          <button key={f.key} type="button" className={styles.filter} aria-pressed={spirit === f.key} onClick={() => setSpirit(f.key)}>
            {f.label}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <div className={styles.empty}>
          <p className={styles.emptyTitle}>
            {query.trim() ? `No recipes match "${query.trim()}".` : 'No recipes match these filters.'}
          </p>
          <p className={styles.emptyText}>Try a shorter word, or clear the filters to see all {book.length}.</p>
          <button type="button" className={styles.clear} onClick={clearAll}>
            Clear search and filters
          </button>
        </div>
      ) : (
        <ul className={styles.list}>
          {shown.map((m) => (
            <RecipeRow key={m.recipe.id} {...m} showStatus saveToList />
          ))}
        </ul>
      )}
    </>
  )
}

export default RecipeBook
