import { Check, Search, X } from 'lucide-react'
import { useState } from 'react'
import { CATEGORY_LABELS } from '../logic/cart.ts'
import { ownedIngredientIds } from '../logic/matching.ts'
import { searchIngredients } from '../logic/search.ts'
import { useStore } from '../store/useStore.ts'
import sheet from './Sheet.module.css'
import styles from './IngredientPicker.module.css'
import { useSheet } from './useSheet.ts'

/** "Choose an ingredient" for a recipe form row (PRD section 18): the Add items search, basics included. */
function IngredientPicker({ onPick, onClose }: { onPick: (ingredientId: string) => void; onClose: () => void }) {
  const dialogRef = useSheet()
  const bottles = useStore((s) => s.bottles)
  const [query, setQuery] = useState('')
  const owned = ownedIngredientIds(bottles)
  const results = searchIngredients(query, { includeBasics: true })

  return (
    <dialog ref={dialogRef} className={`${sheet.sheet} ${sheet.tall}`} onClose={onClose} aria-labelledby="picker-title">
      <header className={sheet.header}>
        <h2 id="picker-title">Choose an ingredient</h2>
        <button type="button" className={sheet.close} onClick={onClose} aria-label="Close">
          <X size={22} aria-hidden />
        </button>
      </header>
      <div className={sheet.body}>
        <label className={styles.search}>
          <Search size={18} aria-hidden />
          <input
            type="search"
            aria-label="Search ingredients"
            placeholder="Search, like “lime” or “cachaca”"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        {query.trim() && results.length === 0 && <p className={sheet.hint}>Nothing by that name. Try another spelling.</p>}
        <ul className={styles.results}>
          {results.map((i) => (
            <li key={i.id}>
              <button
                type="button"
                className={styles.result}
                onClick={() => {
                  onPick(i.id)
                  onClose()
                }}
              >
                <span className={styles.text}>
                  <span className={styles.name}>{i.name}</span>
                  <span className={styles.category}>{CATEGORY_LABELS[i.category]}</span>
                </span>
                {owned.has(i.id) && (
                  <span className={styles.owned}>
                    <Check size={14} strokeWidth={2.6} aria-hidden />
                    On your cart
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  )
}

export default IngredientPicker
