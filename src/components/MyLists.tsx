import { ChevronRight, Plus } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { ALL_RECIPES } from '../data/recipes.ts'
import { splitRecipeIds } from '../logic/favorites.ts'
import { useStore } from '../store/useStore.ts'
import styles from './MyLists.module.css'

/** The My lists section under Favorites (PRD section 16): one row per drink list, and New list. */
function MyLists({ owned }: { owned: Set<string> }) {
  const lists = useStore((s) => s.lists)
  const allowSwaps = useStore((s) => s.settings.allowSwaps)
  const createList = useStore((s) => s.createList)
  const navigate = useNavigate()
  const [creating, setCreating] = useState(false)
  const [name, setName] = useState('')

  const create = (e: FormEvent) => {
    e.preventDefault()
    const id = createList(name)
    if (id) navigate(`/recipes/lists/${id}`)
  }

  return (
    <section aria-labelledby="my-lists">
      <h2 id="my-lists" className={styles.heading}>
        My lists · {lists.length}
      </h2>
      {lists.length === 0 && <p className={styles.empty}>No lists yet. Make one for date night, the patio, whatever you like.</p>}
      <div className={styles.card}>
        {lists.length > 0 && (
          <ul className={styles.rows}>
            {lists.map((l) => {
              const { ready, missing } = splitRecipeIds(l.recipeIds, ALL_RECIPES, owned, allowSwaps)
              const drinks = ready.length + missing.length
              return (
                <li key={l.id}>
                  <Link to={`/recipes/lists/${l.id}`} className={styles.row}>
                    <span className={styles.text}>
                      <span className={styles.name}>{l.name}</span>
                      <span className={styles.count}>
                        {drinks} {drinks === 1 ? 'drink' : 'drinks'} · <span className={styles.ready}>{ready.length} ready</span>
                      </span>
                    </span>
                    <ChevronRight size={20} aria-hidden />
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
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
    </section>
  )
}

export default MyLists
