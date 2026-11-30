import { ArrowLeftRight, Check, X } from 'lucide-react'
import { Link } from 'react-router'
import { ingredientName } from '../logic/cart.ts'
import type { MakeableRecipe } from '../logic/matching.ts'
import { sourceLabel, swapText } from '../logic/recipeDisplay.ts'
import FavoriteButton from './FavoriteButton.tsx'
import GlassIcon from './GlassIcon.tsx'
import styles from './RecipeRow.module.css'

type Props = MakeableRecipe & {
  /** Show Ready / Swap as a word too. Favorites leaves it off: its section heading already says Ready. */
  showStatus?: boolean
}

/** A compact recipe card: glass, name, status and source, with the heart. Used on Recipes. */
function RecipeRow({ recipe, match, showStatus = false }: Props) {
  const ready = match.status !== 'missing'
  const source = <span className={styles.sub}>{sourceLabel(recipe.source)}</span>

  let status = null
  if (!ready) {
    status = (
      <span className={`${styles.status} ${styles.missing}`}>
        <X size={14} strokeWidth={2.8} aria-hidden />
        Needs {match.missing.map((id) => ingredientName(id).toLowerCase()).join(', ')}
      </span>
    )
  } else if (showStatus && match.status === 'swap') {
    status = (
      <span className={`${styles.status} ${styles.swap}`}>
        <ArrowLeftRight size={14} strokeWidth={2.4} aria-hidden />
        Swap: {swapText(match.swaps)}
      </span>
    )
  } else if (showStatus) {
    status = (
      <span className={`${styles.status} ${styles.ready}`}>
        <Check size={14} strokeWidth={2.6} aria-hidden />
        Ready to make
      </span>
    )
  }

  return (
    <li className={ready ? styles.row : `${styles.row} ${styles.muted}`}>
      <Link to={`/make/${recipe.id}`} className={styles.link}>
        <span className={styles.glass}>
          <GlassIcon glass={recipe.glass} size={24} />
        </span>
        <span className={styles.text}>
          <span className={styles.name}>{recipe.name}</span>
          {status}
          {/* Favorites shows the source only on ready rows, as before. */}
          {(showStatus || ready) && source}
        </span>
      </Link>
      <FavoriteButton recipeId={recipe.id} className={styles.heart} />
    </li>
  )
}

export default RecipeRow
