import { ChevronRight, Heart, Plus } from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { splitFavorites, splitRecipeIds } from '../logic/favorites.ts'
import { ownedIngredientIds } from '../logic/matching.ts'
import { useStore } from '../store/useStore.ts'
import { useAllRecipes } from '../store/useAllRecipes.ts'
import styles from './MyLists.module.css'

function Row({ to, name, split, favorite = false }: { to: string; name: string; split: { ready: unknown[]; missing: unknown[] }; favorite?: boolean }) {
  const drinks = split.ready.length + split.missing.length
  return (
    <li>
      <Link to={to} className={styles.row}>
        <span className={styles.text}>
          <span className={styles.name}>
            {favorite && <Heart size={16} fill="currentColor" className={styles.heart} aria-hidden />}
            {name}
          </span>
          <span className={styles.count}>
            {drinks} {drinks === 1 ? 'drink' : 'drinks'} · <span className={styles.ready}>{split.ready.length} ready</span>
          </span>
        </span>
        <ChevronRight size={20} className={styles.chevron} aria-hidden />
      </Link>
    </li>
  )
}

/** The lists on Saved (PRD section 16): Favorites pinned first, then each drink list, then New list. */
function MyLists() {
  const recipes = useAllRecipes()
  const favorites = useStore((s) => s.favorites)
  const lists = useStore((s) => s.lists)
  const bottles = useStore((s) => s.bottles)
  const allowSwaps = useStore((s) => s.settings.allowSwaps)
  const createList = useStore((s) => s.createList)
  const navigate = useNavigate()
  const [creating, setCreating] = useState(false)
  const [name, setName] = useState('')
  const owned = useMemo(() => ownedIngredientIds(bottles), [bottles])

  const create = (e: FormEvent) => {
    e.preventDefault()
    const id = createList(name)
    if (id) navigate(`/recipes/lists/${id}`)
  }

  return (
    <>
      <div className={styles.card}>
        <ul className={styles.rows}>
          <Row to="/recipes/saved/favorites" name="Favorites" favorite split={splitFavorites(favorites, recipes, owned, allowSwaps)} />
          {lists.map((l) => (
            <Row key={l.id} to={`/recipes/lists/${l.id}`} name={l.name} split={splitRecipeIds(l.recipeIds, recipes, owned, allowSwaps)} />
          ))}
        </ul>
        {creating ? (
          <form className={styles.form} onSubmit={create}>
            <label htmlFor="new-list-name" className={styles.label}>
              New list
            </label>
            <div className={styles.formRow}>
              <input
                id="new-list-name"
                className={styles.input}
                maxLength={40}
                placeholder="Like Date night or Patio drinks"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoFocus
              />
              <button type="submit" className={styles.create} disabled={!name.trim()}>
                Create
              </button>
            </div>
            <button type="button" className={styles.cancel} onClick={() => setCreating(false)}>
              Cancel
            </button>
          </form>
        ) : (
          <button type="button" className={styles.newList} onClick={() => setCreating(true)}>
            <span className={styles.plus}>
              <Plus size={18} strokeWidth={2.4} aria-hidden />
            </span>
            New list
          </button>
        )}
      </div>
      {lists.length === 0 && <p className={styles.empty}>No lists of your own yet. Make one for date night, the patio, whatever you like.</p>}
    </>
  )
}

export default MyLists
