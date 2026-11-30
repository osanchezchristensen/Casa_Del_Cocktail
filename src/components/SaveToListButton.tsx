import { ListPlus } from 'lucide-react'
import { useState } from 'react'
import fav from './FavoriteButton.module.css'
import SaveToListSheet from './SaveToListSheet.tsx'
import styles from './SaveToListButton.module.css'

/** The list-plus button next to the heart. Opens the Save to list sheet. `large` matches the recipe page heart. */
function SaveToListButton({
  recipeId,
  recipeName,
  large,
  className = '',
}: {
  recipeId: string
  recipeName: string
  large?: boolean
  className?: string
}) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        type="button"
        className={`${large ? fav.large : fav.small} ${styles.button} ${className}`}
        aria-label={`Save ${recipeName} to a list`}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <ListPlus size={large ? 22 : 20} aria-hidden />
      </button>
      {open && <SaveToListSheet recipeId={recipeId} recipeName={recipeName} onClose={() => setOpen(false)} />}
    </>
  )
}

export default SaveToListButton
