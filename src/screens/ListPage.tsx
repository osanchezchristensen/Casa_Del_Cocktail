import { Check, ChevronDown, ChevronLeft, ChevronUp, Pencil, Trash2, X } from 'lucide-react'
import { useCallback, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import HeaderBlob from '../components/HeaderBlob.tsx'
import ListColorPicker from '../components/ListColorPicker.tsx'
import RecipeRow from '../components/RecipeRow.tsx'
import sheet from '../components/Sheet.module.css'
import UndoBar, { type UndoItem } from '../components/UndoBar.tsx'
import { useSheet } from '../components/useSheet.ts'
import { splitRecipeIds } from '../logic/favorites.ts'
import { ownedIngredientIds } from '../logic/matching.ts'
import { useStore } from '../store/useStore.ts'
import { useAllRecipes } from '../store/useAllRecipes.ts'
import type { ListColor, RecipeList } from '../types.ts'
import favStyles from './Favorites.module.css'
import styles from './ListPage.module.css'

const back = (
  <Link to="/recipes/saved" className={styles.back}>
    <ChevronLeft size={20} aria-hidden />
    Saved
  </Link>
)

/** "Delete Date night?" bottom sheet. Same <dialog> pattern as the other sheets. */
function DeleteSheet({ list, onDelete, onClose }: { list: RecipeList; onDelete: () => void; onClose: () => void }) {
  // Keep it gets focus first, so pressing Enter right away doesn't delete the list.
  const keepRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useSheet(keepRef)
  return (
    <dialog ref={dialogRef} className={sheet.sheet} onClose={onClose} aria-labelledby="delete-title">
      <header className={sheet.header}>
        <h2 id="delete-title">Delete {list.name}?</h2>
      </header>
      <p className={`${sheet.body} ${styles.deleteText}`}>
        The list goes away. The drinks stay in the app, and your favorites don't change.
      </p>
      <footer className={`${sheet.footer} ${styles.deleteButtons}`}>
        <button type="button" className={styles.deleteConfirm} onClick={onDelete}>
          Delete list
        </button>
        <button ref={keepRef} type="button" className={sheet.secondary} onClick={onClose}>
          Keep it
        </button>
      </footer>
    </dialog>
  )
}

/** One drink list (PRD section 16): Ready / Missing in your order, and Edit to reorder, rename or delete. */
function ListPage() {
  const recipes = useAllRecipes()
  const { id } = useParams()
  const list = useStore((s) => s.lists.find((l) => l.id === id))
  const bottles = useStore((s) => s.bottles)
  const allowSwaps = useStore((s) => s.settings.allowSwaps)
  const { updateList, deleteList, addToList, removeFromList, moveInList } = useStore.getState()
  const navigate = useNavigate()
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [color, setColor] = useState<ListColor | undefined>()
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [undo, setUndo] = useState<UndoItem | null>(null)
  const clearUndo = useCallback(() => setUndo(null), [])

  const { ready, missing } = useMemo(
    () => splitRecipeIds(list?.recipeIds ?? [], recipes, ownedIngredientIds(bottles), allowSwaps),
    [recipes, list, bottles, allowSwaps],
  )

  if (!list) {
    return (
      <>
        {back}
        <h1 className={styles.notFound}>This list isn't here anymore.</h1>
        <p className={styles.sub}>
          It may have been deleted. Your other lists are on <Link to="/recipes/saved">Saved</Link>.
        </p>
      </>
    )
  }

  const total = ready.length + missing.length
  // Edit shows the drinks in list order, skipping recipes no longer in the app (they stay saved).
  // shortcut: moving next to a skipped id swaps with the hidden one, so that tap looks like it did nothing; rare (a removed book file), fix if it matters.
  const drinks = list.recipeIds.flatMap((rid) => recipes.filter((r) => r.id === rid))

  const startEditing = () => {
    setName(list.name)
    setDescription(list.description ?? '')
    setColor(list.color)
    setEditing(true)
  }
  const finishEditing = () => {
    updateList(list.id, { name, description, color })
    setEditing(false)
  }
  const remove = (recipeId: string, recipeName: string) => {
    const at = list.recipeIds.indexOf(recipeId)
    removeFromList(list.id, recipeId)
    setUndo({ message: `Took ${recipeName} off the list.`, undo: () => addToList(list.id, recipeId, at) })
  }

  return (
    <>
      {/* While editing, the blob previews the color you picked. */}
      <HeaderBlob variant="favorites" color={editing ? color : list.color} />
      <div className={styles.topRow}>
        {back}
        {editing ? (
          <button type="button" className={styles.done} onClick={finishEditing}>
            Done
          </button>
        ) : (
          <button type="button" className={styles.edit} onClick={startEditing}>
            <Pencil size={16} aria-hidden />
            Edit
          </button>
        )}
      </div>
      <h1 className={styles.title}>{list.name}</h1>
      {!editing && list.description && <p className={styles.description}>{list.description}</p>}
      <p className={styles.sub}>
        {editing
          ? `Editing · ${total} ${total === 1 ? 'drink' : 'drinks'}`
          : `${total} ${total === 1 ? 'drink' : 'drinks'} · ${ready.length} ready to make`}
      </p>

      {editing ? (
        <>
          <label htmlFor="list-name" className={styles.label}>
            List name
          </label>
          <input
            id="list-name"
            className={styles.input}
            maxLength={40}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <label htmlFor="list-description" className={`${styles.label} ${styles.secondLabel}`}>
            Description <span className={styles.optional}>(optional)</span>
          </label>
          <textarea
            id="list-description"
            className={`${styles.input} ${styles.textarea}`}
            maxLength={120}
            rows={2}
            placeholder="What's it for? Like Slow sippers for after dinner."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <ListColorPicker value={color} onChange={setColor} />

          {drinks.length > 0 && (
            <>
              <p className={styles.hint}>Use the arrows to set the order. It's the order you'll see on the list.</p>
              <ol className={styles.editList}>
                {drinks.map((r, i) => (
                  <li key={r.id} className={styles.editRow}>
                    <span className={styles.number}>{i + 1}</span>
                    <span className={styles.editName}>{r.name}</span>
                    <button
                      type="button"
                      className={styles.move}
                      aria-label={`Move ${r.name} up`}
                      disabled={i === 0}
                      onClick={() => moveInList(list.id, r.id, -1)}
                    >
                      <ChevronUp size={20} strokeWidth={2.4} aria-hidden />
                    </button>
                    <button
                      type="button"
                      className={styles.move}
                      aria-label={`Move ${r.name} down`}
                      disabled={i === drinks.length - 1}
                      onClick={() => moveInList(list.id, r.id, 1)}
                    >
                      <ChevronDown size={20} strokeWidth={2.4} aria-hidden />
                    </button>
                    <button
                      type="button"
                      className={styles.remove}
                      aria-label={`Remove ${r.name} from this list`}
                      onClick={() => remove(r.id, r.name)}
                    >
                      <X size={20} strokeWidth={2.4} aria-hidden />
                    </button>
                  </li>
                ))}
              </ol>
            </>
          )}

          <button type="button" className={styles.deleteList} onClick={() => setConfirmDelete(true)}>
            <Trash2 size={18} aria-hidden />
            Delete list
          </button>
        </>
      ) : (
        <>
          {total === 0 && (
            <p className={styles.sub}>
              Nothing here yet. Find drinks in <Link to="/recipes">All recipes</Link> and tap the list button to add them.
            </p>
          )}
          {ready.length > 0 && (
            <>
              <h2 className={`${favStyles.section} ${favStyles.readyHead}`}>
                <Check size={16} strokeWidth={2.6} aria-hidden />
                Ready to make · {ready.length}
              </h2>
              <ul className={favStyles.list}>
                {ready.map((m) => (
                  <RecipeRow key={m.recipe.id} {...m} showStatus saveToList />
                ))}
              </ul>
            </>
          )}
          {missing.length > 0 && (
            <>
              <h2 className={favStyles.section}>Missing something · {missing.length}</h2>
              <ul className={favStyles.list}>
                {missing.map((m) => (
                  <RecipeRow key={m.recipe.id} {...m} showStatus saveToList />
                ))}
              </ul>
            </>
          )}
        </>
      )}

      {confirmDelete && (
        <DeleteSheet
          list={list}
          onClose={() => setConfirmDelete(false)}
          onDelete={() => {
            deleteList(list.id)
            navigate('/recipes/favorites', { replace: true })
          }}
        />
      )}
      <UndoBar item={undo} onClear={clearUndo} />
    </>
  )
}

export default ListPage
