import { Check } from 'lucide-react'
import { LIST_COLORS, type ListColor } from '../types.ts'
import styles from './ListColorPicker.module.css'

const NAMES: Record<ListColor, string> = { amber: 'Amber', mustard: 'Mustard', avocado: 'Avocado', teal: 'Teal', rust: 'Rust' }

/**
 * The Color row in a list's Edit mode (PRD section 17): None plus five swatches, as a radio group,
 * so arrow keys move between them. The chosen one has a ring, a check and bold text, not just color.
 */
function ListColorPicker({ value, onChange }: { value: ListColor | undefined; onChange: (color: ListColor | undefined) => void }) {
  const options: { key: ListColor | undefined; name: string }[] = [
    { key: undefined, name: 'None' },
    ...LIST_COLORS.map((key) => ({ key, name: NAMES[key] })),
  ]
  return (
    <fieldset className={styles.picker}>
      <legend className={styles.legend}>Color</legend>
      <div className={styles.options}>
        {options.map(({ key, name }) => (
          <label key={name} className={styles.option}>
            <input type="radio" name="list-color" checked={value === key} onChange={() => onChange(key)} />
            <span className={`${styles.swatch} ${key ? styles[key] : styles.none}`}>
              {value === key && key && <Check size={16} strokeWidth={3} aria-hidden />}
            </span>
            {name}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export default ListColorPicker
