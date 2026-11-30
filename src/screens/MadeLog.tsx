import { ChevronLeft, X } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { Link } from 'react-router'
import GlassIcon from '../components/GlassIcon.tsx'
import HeaderBlob from '../components/HeaderBlob.tsx'
import UndoBar, { type UndoItem } from '../components/UndoBar.tsx'
import { groupMadeByDay, type MadeEntry } from '../logic/made.ts'
import { useStore } from '../store/useStore.ts'
import { useAllRecipes } from '../store/useAllRecipes.ts'
import page from './ListPage.module.css'
import styles from './MadeLog.module.css'

const time = (iso: string) => new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })

/** Drinks I've made (PRD section 17): the "I made this" log by day, newest first, with remove and undo. */
function MadeLog() {
  const recipes = useAllRecipes()
  const madeDrinks = useStore((s) => s.madeDrinks)
  const { removeMade, restoreMade } = useStore.getState()
  const [undo, setUndo] = useState<UndoItem | null>(null)
  const clearUndo = useCallback(() => setUndo(null), [])
  const days = useMemo(() => groupMadeByDay(madeDrinks, recipes), [recipes, madeDrinks])
  const total = days.reduce((n, d) => n + d.entries.length, 0)

  const remove = (entry: MadeEntry) => {
    const { recipeId, madeAt } = entry
    removeMade({ recipeId, madeAt })
    setUndo({ message: `Took ${entry.recipe.name} off the log.`, undo: () => restoreMade({ recipeId, madeAt }) })
  }

  return (
    <>
      <HeaderBlob variant="made" />
      <div className={page.topRow}>
        <Link to="/" className={page.back}>
          <ChevronLeft size={20} aria-hidden />
          Home
        </Link>
      </div>
      <h1 className={page.title}>Drinks I've made</h1>
      {total === 0 ? (
        <p className={page.sub}>
          Nothing logged yet. Make something from <Link to="/make">Make Now</Link>, then tap I made this.
        </p>
      ) : (
        <p className={page.sub}>
          {total} {total === 1 ? 'drink' : 'drinks'} made
        </p>
      )}

      {days.map((day) => (
        <section key={day.label} aria-labelledby={`day-${day.label}`}>
          <h2 id={`day-${day.label}`} className={styles.day}>
            {day.label}
          </h2>
          <ul className={styles.entries}>
            {day.entries.map((e) => (
              <li key={`${e.recipeId}-${e.madeAt}`} className={styles.entry}>
                <span className={styles.glass}>
                  <GlassIcon glass={e.recipe.glass} size={20} />
                </span>
                <Link to={`/make/${e.recipeId}`} className={styles.link}>
                  <span className={styles.name}>{e.recipe.name}</span>
                  <span className={styles.time}>{time(e.madeAt)}</span>
                </Link>
                <button
                  type="button"
                  className={styles.remove}
                  aria-label={`Remove ${e.recipe.name}, ${time(e.madeAt)}`}
                  onClick={() => remove(e)}
                >
                  <X size={20} strokeWidth={2.4} aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <UndoBar item={undo} onClear={clearUndo} />
    </>
  )
}

export default MadeLog
