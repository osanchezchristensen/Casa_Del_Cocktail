import { NavLink } from 'react-router'
import HeaderBlob from './HeaderBlob.tsx'
import styles from './RecipesHeader.module.css'

/** The top of the Recipes tab: title, a count line and the All / Favorites switch (PRD section 16). */
function RecipesHeader({ subtitle }: { subtitle: string }) {
  return (
    <>
      <HeaderBlob variant="favorites" />
      <h1 className={styles.title}>Recipes</h1>
      <p className={styles.subtitle}>{subtitle}</p>
      {/* Links, not tabs: each view has its own address, so Back and Home's links work. */}
      <nav className={styles.switch} aria-label="Which recipes">
        <NavLink to="/recipes" end className={styles.option}>
          All
        </NavLink>
        <NavLink to="/recipes/favorites" className={styles.option}>
          Favorites
        </NavLink>
      </nav>
    </>
  )
}

export default RecipesHeader
