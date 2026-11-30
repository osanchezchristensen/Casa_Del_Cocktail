import { AlertCircle, ChevronLeft, Plus, Search, X } from 'lucide-react'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import IngredientPicker from '../components/IngredientPicker.tsx'
import sheet from '../components/Sheet.module.css'
import { useSheet } from '../components/useSheet.ts'
import { ingredientName } from '../logic/cart.ts'
import { checkRecipeForm, formFromRecipe, type IngredientRow, type RecipeForm as FormState } from '../logic/recipeForm.ts'
import { useStore } from '../store/useStore.ts'
import { GLASSES, METHODS, UNITS } from '../types.ts'
import list from './ListPage.module.css'
import styles from './RecipeForm.module.css'

const newRow = (): IngredientRow => ({ key: crypto.randomUUID(), ingredientId: '', amount: '', unit: 'oz', optional: false, garnish: false })
const newStep = () => ({ key: crypto.randomUUID(), text: '' })
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** "Leave without saving?" Keep editing comes first and has focus, so Enter never throws a recipe away. */
function LeaveSheet({ editing, onLeave, onClose }: { editing: boolean; onLeave: () => void; onClose: () => void }) {
  const keepRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useSheet(keepRef)
  return (
    <dialog ref={dialogRef} className={sheet.sheet} onClose={onClose} aria-labelledby="leave-title">
      <header className={sheet.header}>
        <h2 id="leave-title">Leave without saving?</h2>
      </header>
      <p className={`${sheet.body} ${list.deleteText}`}>{editing ? "Your changes won't be saved." : "This recipe won't be saved."}</p>
      <footer className={`${sheet.footer} ${list.deleteButtons}`}>
        <button ref={keepRef} type="button" className={sheet.secondary} onClick={onClose}>
          Keep editing
        </button>
        <button type="button" className={list.deleteConfirm} onClick={onLeave}>
          Leave without saving
        </button>
      </footer>
    </dialog>
  )
}

function Problem({ id, text }: { id: string; text?: string }) {
  if (!text) return null
  return (
    <p id={id} className={styles.problem}>
      <AlertCircle size={14} strokeWidth={2.6} aria-hidden />
      {text}
    </p>
  )
}

/**
 * Add a recipe of your own, or edit one at /recipes/edit/:id (PRD section 18).
 * Messages show only after the first Save, then update as you fix things.
 */
function RecipeForm() {
  const { id: editId } = useParams()
  // Only your own recipes can be edited; the starter set and book files never are.
  const editing = useStore((s) => (editId ? s.myRecipes.find((r) => r.id === editId) : undefined))
  const books = useStore((s) => s.books)
  const addRecipe = useStore((s) => s.addRecipe)
  const updateRecipe = useStore((s) => s.updateRecipe)
  const addBook = useStore((s) => s.addBook)
  const navigate = useNavigate()
  // 'default' means this page was opened directly (a link or reload), so there's no earlier app page to go back to.
  const canGoBack = useLocation().key !== 'default'
  const id = useId()
  const alertRef = useRef<HTMLDivElement>(null)

  // What the form started as, so leaving can tell whether anything was typed.
  const [startForm] = useState<FormState>(() => editing ? formFromRecipe(editing, books) : ({
    name: '',
    glass: 'rocks',
    method: 'built',
    sourceType: 'mine',
    bookId: books[0]?.id ?? 'new',
    newTitle: '',
    newAuthor: '',
    page: '',
    ingredients: [newRow()],
    steps: [newStep()],
  }))
  const [form, setForm] = useState<FormState>(startForm)
  const [confirmLeave, setConfirmLeave] = useState(false)
  const [attempts, setAttempts] = useState(0)
  const [picking, setPicking] = useState<string | null>(null)

  const result = useMemo(() => checkRecipeForm(form, books), [form, books])
  const errors = attempts > 0 && !result.ok ? result.errors : {}

  // After a Save with problems, move to the message at the top so screen readers hear it.
  useEffect(() => {
    if (attempts > 0) alertRef.current?.focus()
  }, [attempts])

  const update = (changes: Partial<FormState>) => setForm((f) => ({ ...f, ...changes }))
  const updateRow = (key: string, changes: Partial<IngredientRow>) =>
    setForm((f) => ({ ...f, ingredients: f.ingredients.map((r) => (r.key === key ? { ...r, ...changes } : r)) }))

  const save = () => {
    if (!result.ok) {
      setAttempts((n) => n + 1)
      return
    }
    if (result.newBook) addBook(result.newBook.title, result.newBook.author)
    // Editing keeps the id, so favorites, lists and the made-drinks log still find it.
    if (editing) {
      updateRecipe(editing.id, result.recipe)
      // Back to the recipe page you came from, so Back there doesn't land on the same page twice.
      if (canGoBack) navigate(-1)
      else navigate(`/make/${editing.id}`, { replace: true })
      return
    }
    navigate(`/make/${addRecipe(result.recipe)}`, { replace: true })
  }

  if (editId && !editing) {
    return (
      <>
        <Link to="/recipes" className={styles.back}>
          <ChevronLeft size={20} aria-hidden />
          Recipes
        </Link>
        <h1 className={styles.title}>This recipe isn't here anymore.</h1>
        <p className={styles.intro}>
          It may have been deleted. Your recipes are in <Link to="/recipes">Recipes</Link>.
        </p>
      </>
    )
  }
  const leaveNow = () => (canGoBack ? navigate(-1) : navigate(editing ? `/make/${editing.id}` : '/recipes'))
  // Typed something? Ask first, so one tap never throws a recipe away.
  const tryLeave = () => (JSON.stringify(form) === JSON.stringify(startForm) ? leaveNow() : setConfirmLeave(true))

  const err = (name: string) => `${id}-${name}-problem`
  const newBookOpen = form.sourceType === 'book' && (form.bookId === 'new' || !books.some((b) => b.id === form.bookId))

  return (
    <>
      <button type="button" className={styles.back} onClick={tryLeave}>
        <ChevronLeft size={20} aria-hidden />
        {editing ? 'Back to the recipe' : 'Recipes'}
      </button>
      <h1 className={styles.title}>{editing ? 'Edit recipe' : 'New recipe'}</h1>
      {!editing && <p className={styles.intro}>Your recipe works like any other: it shows on Make Now when you can make it.</p>}

      {attempts > 0 && !result.ok && (
        <div ref={alertRef} tabIndex={-1} role="alert" className={styles.alert}>
          <AlertCircle size={18} aria-hidden />
          <span>
            <b>A few things to fill in</b> before it can be saved. They're marked below.
          </span>
        </div>
      )}

      <form
        className={styles.form}
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          save()
        }}
      >
        <label className={styles.label}>
          Name
          <input
            className={styles.input}
            maxLength={60}
            placeholder="Like Porch Swing"
            value={form.name}
            onChange={(e) => update({ name: e.target.value })}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? err('name') : undefined}
          />
          <Problem id={err('name')} text={errors.name} />
        </label>

        <div className={styles.pair}>
          <label className={styles.label}>
            Glass
            <select className={styles.input} value={form.glass} onChange={(e) => update({ glass: e.target.value as FormState['glass'] })}>
              {GLASSES.map((g) => (
                <option key={g} value={g}>
                  {capitalize(g)}
                </option>
              ))}
            </select>
          </label>
          <label className={styles.label}>
            Method
            <select className={styles.input} value={form.method} onChange={(e) => update({ method: e.target.value as FormState['method'] })}>
              {METHODS.map((m) => (
                <option key={m} value={m}>
                  {capitalize(m)}
                </option>
              ))}
            </select>
          </label>
        </div>

        <fieldset className={styles.fieldset}>
          <legend className={styles.legend}>Source</legend>
          <div className={styles.switch}>
            {(['mine', 'book'] as const).map((type) => (
              <label key={type} className={styles.switchOption}>
                <input type="radio" name={`${id}-source`} checked={form.sourceType === type} onChange={() => update({ sourceType: type })} />
                {type === 'mine' ? 'My recipe' : 'From a book'}
              </label>
            ))}
          </div>
        </fieldset>

        {form.sourceType === 'book' && (
          <div className={styles.card}>
            {books.length > 0 && (
              <label className={styles.label}>
                Book
                <select className={styles.input} value={form.bookId} onChange={(e) => update({ bookId: e.target.value })}>
                  {books.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.title}
                    </option>
                  ))}
                  <option value="new">New book…</option>
                </select>
              </label>
            )}
            {newBookOpen && (
              <div className={styles.newBook}>
                <label className={styles.label}>
                  Book title
                  <input
                    className={styles.input}
                    maxLength={120}
                    value={form.newTitle}
                    onChange={(e) => update({ newTitle: e.target.value })}
                    aria-invalid={!!errors.book && !form.newTitle.trim()}
                    aria-describedby={errors.book ? err('book') : undefined}
                  />
                </label>
                <label className={styles.label}>
                  Author
                  <input
                    className={styles.input}
                    maxLength={120}
                    value={form.newAuthor}
                    onChange={(e) => update({ newAuthor: e.target.value })}
                    aria-invalid={!!errors.book && !form.newAuthor.trim()}
                    aria-describedby={errors.book ? err('book') : undefined}
                  />
                </label>
                <Problem id={err('book')} text={errors.book} />
              </div>
            )}
            <label className={`${styles.label} ${styles.page}`}>
              Page
              <input
                className={styles.input}
                inputMode="numeric"
                value={form.page}
                onChange={(e) => update({ page: e.target.value })}
                aria-invalid={!!errors.page}
                aria-describedby={errors.page ? err('page') : undefined}
              />
            </label>
            <Problem id={err('page')} text={errors.page} />
          </div>
        )}

        <section aria-labelledby={`${id}-ingredients`}>
          <h2 id={`${id}-ingredients`} className={styles.heading}>
            Ingredients
          </h2>
          <div className={styles.card}>
            <ol className={styles.rows}>
              {form.ingredients.map((r, i) => {
                const rowProblem = errors.rows?.[r.key]
                return (
                  <li key={r.key} className={styles.row}>
                    <div className={styles.rowTop}>
                      <button
                        type="button"
                        className={`${styles.pick} ${r.ingredientId ? styles.picked : ''}`}
                        aria-invalid={!!rowProblem && !r.ingredientId}
                        aria-describedby={rowProblem ? err(r.key) : undefined}
                        aria-label={r.ingredientId ? `Ingredient ${i + 1}: ${ingredientName(r.ingredientId)}. Change it` : `Choose ingredient ${i + 1}`}
                        onClick={() => setPicking(r.key)}
                      >
                        {r.ingredientId ? ingredientName(r.ingredientId) : 'Choose an ingredient'}
                        <Search size={18} aria-hidden />
                      </button>
                      <button
                        type="button"
                        className={styles.remove}
                        aria-label={`Remove ingredient ${i + 1}`}
                        disabled={form.ingredients.length === 1}
                        onClick={() => update({ ingredients: form.ingredients.filter((x) => x.key !== r.key) })}
                      >
                        <X size={20} strokeWidth={2.4} aria-hidden />
                      </button>
                    </div>
                    <div className={styles.rowBottom}>
                      {r.unit === 'top' ? (
                        <span className={styles.noAmount}>No amount</span>
                      ) : (
                        <input
                          className={styles.amount}
                          inputMode="decimal"
                          placeholder="Amount"
                          aria-label={`Amount for ingredient ${i + 1}`}
                          value={r.amount}
                          onChange={(e) => updateRow(r.key, { amount: e.target.value })}
                          aria-invalid={!!rowProblem && !!r.ingredientId}
                          aria-describedby={rowProblem ? err(r.key) : undefined}
                        />
                      )}
                      <select
                        className={styles.unit}
                        aria-label={`Unit for ingredient ${i + 1}`}
                        value={r.unit}
                        onChange={(e) => updateRow(r.key, { unit: e.target.value as IngredientRow['unit'] })}
                      >
                        {UNITS.map((u) => (
                          <option key={u} value={u}>
                            {u}
                          </option>
                        ))}
                      </select>
                      <label className={styles.tick}>
                        <input
                          type="checkbox"
                          aria-label={`Optional, ingredient ${i + 1}`}
                          checked={r.optional}
                          onChange={(e) => updateRow(r.key, { optional: e.target.checked })}
                        />
                        Optional
                      </label>
                      <label className={styles.tick}>
                        <input
                          type="checkbox"
                          aria-label={`Garnish, ingredient ${i + 1}`}
                          checked={r.garnish}
                          onChange={(e) => updateRow(r.key, { garnish: e.target.checked })}
                        />
                        Garnish
                      </label>
                    </div>
                    <Problem id={err(r.key)} text={rowProblem} />
                  </li>
                )
              })}
            </ol>
            <Problem id={err('ingredients')} text={errors.ingredients} />
            <button type="button" className={styles.add} onClick={() => update({ ingredients: [...form.ingredients, newRow()] })}>
              <span className={styles.plus}>
                <Plus size={18} strokeWidth={2.4} aria-hidden />
              </span>
              Add ingredient
            </button>
          </div>
        </section>

        <section aria-labelledby={`${id}-steps`}>
          <h2 id={`${id}-steps`} className={styles.heading}>
            Steps
          </h2>
          <div className={styles.card}>
            <ol className={styles.rows}>
              {form.steps.map((s, i) => (
                <li key={s.key} className={`${styles.row} ${styles.step}`}>
                  <span className={styles.number}>{i + 1}</span>
                  <textarea
                    className={`${styles.input} ${styles.textarea}`}
                    rows={2}
                    maxLength={500}
                    aria-label={`Step ${i + 1}`}
                    placeholder={i === 0 ? 'Like: Shake with ice and strain into a chilled coupe.' : undefined}
                    value={s.text}
                    onChange={(e) => update({ steps: form.steps.map((x) => (x.key === s.key ? { ...x, text: e.target.value } : x)) })}
                    aria-invalid={!!errors.steps}
                    aria-describedby={errors.steps ? err('steps') : undefined}
                  />
                  <button
                    type="button"
                    className={styles.remove}
                    aria-label={`Remove step ${i + 1}`}
                    disabled={form.steps.length === 1}
                    onClick={() => update({ steps: form.steps.filter((x) => x.key !== s.key) })}
                  >
                    <X size={20} strokeWidth={2.4} aria-hidden />
                  </button>
                </li>
              ))}
            </ol>
            <Problem id={err('steps')} text={errors.steps} />
            <button type="button" className={styles.add} onClick={() => update({ steps: [...form.steps, newStep()] })}>
              <span className={styles.plus}>
                <Plus size={18} strokeWidth={2.4} aria-hidden />
              </span>
              Add step
            </button>
          </div>
        </section>

        <div className={styles.footer}>
          <button type="button" className={styles.cancel} onClick={tryLeave}>
            Cancel
          </button>
          <button type="submit" className={styles.save}>
            {editing ? 'Save changes' : 'Save recipe'}
          </button>
        </div>
      </form>

      {confirmLeave && <LeaveSheet editing={!!editing} onLeave={leaveNow} onClose={() => setConfirmLeave(false)} />}
      {picking && (
        <IngredientPicker
          onPick={(ingredientId) => updateRow(picking, { ingredientId })}
          onClose={() => setPicking(null)}
        />
      )}
    </>
  )
}

export default RecipeForm
