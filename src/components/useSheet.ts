import { useEffect, useRef, useState, type RefObject } from 'react'

/**
 * Opens a <dialog> sheet with showModal(): dimmed backdrop, Esc closes, focus kept inside.
 * When the sheet goes away, focus goes back to whatever opened it, so keyboard and screen reader
 * users keep their place. `firstFocus` picks what gets focus first, like the safe button in a confirm.
 */
export function useSheet(firstFocus?: RefObject<HTMLElement | null>) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  // Read during the first render, before the sheet takes focus (useState runs this only once).
  const [opener] = useState(() => (document.activeElement instanceof HTMLElement ? document.activeElement : null))

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
    firstFocus?.current?.focus()
    return () => opener?.focus()
  }, [firstFocus, opener])

  return dialogRef
}
