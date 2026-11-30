import { useEffect } from 'react'
import styles from './UndoBar.module.css'

export type UndoItem = { message: string; undo: () => void }

/**
 * The walnut bar above the bottom nav after removing something, with an Undo button.
 * Hides itself after 6 seconds; each new item starts the clock again.
 */
function UndoBar({ item, onClear }: { item: UndoItem | null; onClear: () => void }) {
  useEffect(() => {
    if (!item) return
    const timer = setTimeout(onClear, 6000)
    return () => clearTimeout(timer)
  }, [item, onClear])

  return (
    <div className={styles.area} role="status">
      {item && (
        <div className={styles.bar}>
          <span>{item.message}</span>
          <button
            type="button"
            className={styles.undo}
            onClick={() => {
              item.undo()
              onClear()
            }}
          >
            Undo
          </button>
        </div>
      )}
    </div>
  )
}

export default UndoBar
