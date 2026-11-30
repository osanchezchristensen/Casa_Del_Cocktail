import { useId, useState } from 'react'
import { useStore } from '../store/useStore.ts'
import type { Glass } from '../types.ts'
import styles from './MadeThis.module.css'

/**
 * Each glass as drawn in docs/screens/v1-6-preview.html (viewBox 0 0 44 46).
 * `bowl` holds the liquid; `extra` is the stem, foot or handle; the liquid fills the bowl from `top` down to `bottom`,
 * so stemmed glasses fill from the bottom of the bowl, not the foot.
 */
type Shape = { bowl: string; extra?: string[]; top: number; bottom: number }

const ROCKS: Shape = { bowl: 'M6 15h28l-2.4 22.3a3 3 0 0 1-3 2.7H11.4a3 3 0 0 1-3-2.7Z', top: 21, bottom: 40 }
const HIGHBALL: Shape = { bowl: 'M11 3h18l-1.8 34.3a3 3 0 0 1-3 2.7h-8.4a3 3 0 0 1-3-2.7Z', top: 10, bottom: 40 }

// A Record over every Glass, so a new glass type in the data won't build until it has a drawing.
const SHAPES: Record<Glass, Shape> = {
  rocks: ROCKS,
  other: ROCKS,
  highball: HIGHBALL,
  collins: HIGHBALL,
  coupe: { bowl: 'M4 8h32c0 8.5-7 14-16 14S4 16.5 4 8Z', extra: ['M20 22v15', 'M12 39h16'], top: 11, bottom: 22 },
  flute: { bowl: 'M14 3h12c.4 11-1.6 19-6 21.5C15.6 22 13.6 14 14 3Z', extra: ['M20 24.5V38', 'M14 39.5h12'], top: 8, bottom: 24.5 },
  martini: { bowl: 'M4 6h32L20 23Z', extra: ['M20 23v15', 'M12 39.5h16'], top: 9, bottom: 23 },
  mug: {
    bowl: 'M5 10h24v26a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4Z',
    extra: ['M29 15h3.5a4.5 4.5 0 0 1 4.5 4.5v5a4.5 4.5 0 0 1-4.5 4.5H29'],
    top: 15,
    bottom: 40,
  },
}

/**
 * "I made this" on the recipe page: logs the drink, then plays Fill rise (docs/motion.md).
 * The glass stays full until you leave the page; give it key={recipe.id} so a new recipe starts fresh.
 */
function MadeThis({ recipeId, glass }: { recipeId: string; glass: Glass }) {
  const logMade = useStore((s) => s.logMade)
  const [made, setMade] = useState(false)
  const clipId = useId()
  const shape = SHAPES[glass]

  if (!made) {
    return (
      <button
        type="button"
        className={styles.button}
        onClick={() => {
          logMade(recipeId)
          setMade(true)
        }}
      >
        I made this
      </button>
    )
  }

  return (
    <div className={styles.done} role="status">
      <svg className={styles.glass} viewBox="0 0 44 46" width={44} height={46} aria-hidden="true">
        <clipPath id={clipId}>
          <path d={shape.bowl} />
        </clipPath>
        <g className={styles.wobble}>
          <rect
            className={styles.liquid}
            x="0"
            y={shape.top}
            width="40"
            height={shape.bottom - shape.top}
            clipPath={`url(#${clipId})`}
          />
          <path d={shape.bowl} className={styles.outline} />
          {shape.extra?.map((d) => (
            <path key={d} d={d} className={styles.outline} />
          ))}
        </g>
        <g className={styles.check}>
          <circle cx="34" cy="35" r="9" />
          <path d="M30 35l3 3 5-6" />
        </g>
      </svg>
      <span className={styles.text}>Made it. Cheers!</span>
    </div>
  )
}

export default MadeThis
