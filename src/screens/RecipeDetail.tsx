import { ArrowLeftRight, Check, ChevronLeft, Pencil, Trash2, X } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import FavoriteButton from '../components/FavoriteButton.tsx'
import GlassIcon from '../components/GlassIcon.tsx'
import MadeThis from '../components/MadeThis.tsx'
import SaveToListButton from '../components/SaveToListButton.tsx'
import sheet from '../components/Sheet.module.css'
import { useSheet } from '../components/useSheet.ts'
import { ingredientName } from '../logic/cart.ts'
import { ingredientStatuses, matchRecipe, ownedIngredientIds, type RowStatus } from '../logic/matching.ts'
import { formatAmount, lowerFirst, sourceLabel } from '../logic/recipeDisplay.ts'
import { useStore } from '../store/useStore.ts'
import { useAllRecipes } from '../store/useAllRecipes.ts'
import list from './ListPage.module.css'
import styles from './RecipeDetail.module.css'

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

/** "Delete Porch Swing?" (PRD section 18). Keep it comes first and has focus, so Enter never deletes by accident. */
function DeleteRecipeSheet({ name, onDelete, onClose }: { name: string; onDelete: () => void; onClose: () => void }) {
  const keepRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useSheet(keepRef)
  return (
    <dialog ref={dialogRef} className={sheet.sheet} onClose={onClose} aria-labelledby="delete-recipe-title">
      <header className={sheet.header}>
        <h2 id="delete-recipe-title">Delete {name}?</h2>
      </header>
      <p className={`${sheet.body} ${list.deleteText}`}>
        It comes off your favorites and lists. Drinks you logged with I made this stay in your history.
      </p>
      <footer className={`${sheet.footer} ${list.deleteButtons}`}>
        <button ref={keepRef} type="button" className={sheet.secondary} onClick={onClose}>
          Keep it
        </button>
        <button type="button" className={list.deleteConfirm} onClick={onDelete}>
          Delete recipe
        </button>
      </footer>
    </dialog>
  )
}

// Every status has an icon and a word, so color is never the only signal.
const STATUS = {
  have: { Icon: Check, word: 'Have it', className: styles.have },
  swap: { Icon: ArrowLeftRight, word: 'Swap', className: styles.swap },
  missing: { Icon: X, word: 'Missing', className: styles.missing },
}

function Status({ status, optional }: { status: RowStatus; optional: boolean }) {
  const { Icon, word, className } = STATUS[status]
  // A missing garnish never blocks the drink, so it is not shown in alarm colors.
  const tone = optional && status === 'missing' ? styles.quiet : className
  return (
    <span className={`${styles.status} ${tone}`}>
      <Icon size={14} strokeWidth={2.8} aria-hidden />
      {word}
    </span>
  )
}

function RecipeDetail() {
  const recipes = useAllRecipes()
  const { id } = useParams()
  const bottles = useStore((s) => s.bottles)
  const allowSwaps = useStore((s) => s.settings.allowSwaps)
  const recipe = recipes.find((r) => r.id === id)
  const owned = useMemo(() => ownedIngredientIds(bottles), [bottles])
  const deleteRecipe = useStore((s) => s.deleteRecipe)
  const navigate = useNavigate()
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleted, setDeleted] = useState(false)
  // Only recipes you added (ids start with mine-) can be edited or deleted; the starter set and book files can't.
  const mine = !!recipe?.id.startsWith('mine-')

  // Back to wherever you came from (Recipes, a list, Favorites, Make Now...). Opened directly? Make Now.
  const canGoBack = useLocation().key !== 'default'
  const back = (
    <button type="button" className={styles.back} onClick={() => (canGoBack ? navigate(-1) : navigate('/make'))}>
      <ChevronLeft size={20} aria-hidden />
      Back
    </button>
  )

  // Just deleted: show nothing for the moment before Recipes opens, not "We couldn't find that recipe."
  if (!recipe && deleted) return null
  if (!recipe) {
    return (
      <>
        {back}
        <h1 className={styles.notFound}>We couldn't find that recipe.</h1>
      </>
    )
  }

  const statuses = ingredientStatuses(recipe, owned, allowSwaps)
  const { swaps } = matchRecipe(recipe, owned, allowSwaps)

  return (
    <>
      <div className={styles.topRow}>
        {back}
        <span className={styles.topActions}>
          {mine && (
            <Link to={`/recipes/edit/${recipe.id}`} className={list.edit}>
              <Pencil size={16} aria-hidden />
              Edit
            </Link>
          )}
          <SaveToListButton recipeId={recipe.id} recipeName={recipe.name} large />
          <FavoriteButton recipeId={recipe.id} large />
        </span>
      </div>

      <div className={styles.title}>
        <span className={styles.blob}>
          <GlassIcon glass={recipe.glass} size={48} />
        </span>
        <div className={styles.titleText}>
          <h1>{recipe.name}</h1>
          <span className={styles.meta}>
            {capitalize(recipe.method)} · {capitalize(recipe.glass)}
          </span>
          <span className={styles.tag}>{sourceLabel(recipe.source)}</span>
        </div>
      </div>

      {swaps.length > 0 && (
        <p className={styles.swapNote}>
          <ArrowLeftRight size={18} aria-hidden />
          <span>
            <b>{swaps.length > 1 ? 'Made with swaps.' : 'Made with a swap.'}</b>{' '}
            {swaps
              .map((s) => `Your ${lowerFirst(ingredientName(s.used))} stands in for ${lowerFirst(ingredientName(s.needed))}.`)
              .join(' ')}
          </span>
        </p>
      )}

      <h2 className={styles.heading}>Ingredients</h2>
      <ul className={styles.ingredients}>
        {recipe.ingredients.map((ri, i) => {
          const optional = Boolean(ri.garnish || ri.optional)
          return (
            <li key={`${ri.ingredientId}-${i}`} className={styles.row}>
              <span className={optional ? `${styles.amount} ${styles.amountQuiet}` : styles.amount}>
                {formatAmount(ri.amount, ri.unit)}
              </span>
              <span className={styles.ingredient}>
                {ingredientName(ri.ingredientId)}
                {optional && <span className={styles.note}>{ri.garnish ? 'Garnish, optional' : 'Optional'}</span>}
              </span>
              <Status status={statuses[i]} optional={optional} />
            </li>
          )
        })}
      </ul>

      <h2 className={styles.heading}>Recipe</h2>
      <ol className={styles.steps}>
        {recipe.steps.map((step, i) => (
          <li key={i}>{step}</li>
        ))}
      </ol>

      <MadeThis key={recipe.id} recipeId={recipe.id} glass={recipe.glass} />

      {mine && (
        <button type="button" className={`${list.deleteList} ${styles.deleteRecipe}`} onClick={() => setConfirmDelete(true)}>
          <Trash2 size={18} aria-hidden />
          Delete recipe
        </button>
      )}
      {confirmDelete && (
        <DeleteRecipeSheet
          name={recipe.name}
          onClose={() => setConfirmDelete(false)}
          onDelete={() => {
            setDeleted(true)
            deleteRecipe(recipe.id)
            navigate('/recipes', { replace: true })
          }}
        />
      )}
    </>
  )
}

export default RecipeDetail
