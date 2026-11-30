import type { ListColor } from '../types.ts'
import styles from './HeaderBlob.module.css'

type Variant = 'cart' | 'make' | 'unlock' | 'favorites' | 'settings' | 'pick' | 'made'

/** The soft color shape behind a screen's header (brand kit, section 6). One per screen. `color` tints it (a list's color). */
function HeaderBlob({ variant, color }: { variant: Variant; color?: ListColor }) {
  return (
    <div className={styles.clip} aria-hidden>
      <div className={`${styles.blob} ${styles[variant]} ${color ? styles[color] : ''}`} />
    </div>
  )
}

export default HeaderBlob
