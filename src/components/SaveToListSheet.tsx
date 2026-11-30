import { Plus, X } from 'lucide-react'
import { useId, useState, type FormEvent } from 'react'
import { useSheet } from './useSheet.ts'
import { useStore } from '../store/useStore.ts'
import sheet from './Sheet.module.css'
import styles from './SaveToListSheet.module.css'

// Tick a list to add the drink, untick to take it off; changes save right away (PRD section 16).
// Same <dialog> pattern as AddItemsSheet: dimmed backdrop, Esc closes, focus stays inside.
function SaveToListSheet({ recipeId, recipeName, onClose }: { recipeId: string; recipeName: string; onClose: () => void }) {
  const dialogRef = useSheet()
  const lists = useStore((s) => s.lists)
  const addToList = useStore((s) => s.addToList)
  const removeFromList = useStore((s) => s.removeFromList)
  const createList = useStore((s) => s.createList)
  const [name, setName] = useState('')
  const id = useId()

  const addList = (e: FormEvent) => {
    e.preventDefault()
    if (createList(name, recipeId)) setName('')
  }

  return (
    <dialog ref={dialogRef} className={`${sheet.sheet} ${sheet.tall}`} onClose={onClose} aria-labelledby={`${id}-title`}>
      <header className={sheet.header}>
        <div>
          <h2 id={`${id}-title`}>Save to list</h2>
          <p className={styles.drink}>{recipeName}</p>
        </div>
        <button type="button" className={sheet.close} onClick={onClose} aria-label="Close">
          <X size={22} aria-hidden />
        </button>
      </header>

      <div className={sheet.body}>
        {lists.length > 0 && (
          <ul className={styles.lists}>
            {lists.map((l) => {
              const has = l.recipeIds.includes(recipeId)
              return (
                <li key={l.id}>
                  <label className={styles.row}>
                    <input
                      type="checkbox"
                      checked={has}
                      onChange={() => (has ? removeFromList(l.id, recipeId) : addToList(l.id, recipeId))}
                    />
                    {/* Decoration only; a list without a color keeps the space so names line up. */}
                    <span className={`${styles.dot} ${l.color ? styles[l.color] : ''}`} aria-hidden />
                    <span className={styles.text}>
                      <span className={styles.name}>{l.name}</span>
                      <span className={styles.count}>
                        {l.recipeIds.length} {l.recipeIds.length === 1 ? 'drink' : 'drinks'}
                      </span>
                    </span>
                  </label>
                </li>
              )
            })}
          </ul>
        )}

        <form onSubmit={addList}>
          <label htmlFor={`${id}-new`} className={sheet.fieldLabel}>
            New list
          </label>
          <div className={styles.newRow}>
            <input
              id={`${id}-new`}
              className={sheet.input}
              maxLength={40}
              placeholder="Like Date night or Patio drinks"
              value={name}
              onChange={(e) => setName(e.target.value)}
              aria-describedby={`${id}-hint`}
            />
            <button type="submit" className={styles.add} disabled={!name.trim()}>
              <Plus size={18} strokeWidth={2.4} aria-hidden />
              Add
            </button>
          </div>
          <p id={`${id}-hint`} className={styles.hint}>
            Makes the list with {recipeName} already in it.
          </p>
        </form>
      </div>

      <footer className={sheet.footer}>
        <button type="button" className={sheet.primary} onClick={onClose}>
          Done
        </button>
      </footer>
    </dialog>
  )
}

export default SaveToListSheet
