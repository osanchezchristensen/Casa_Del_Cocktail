import MyLists from '../components/MyLists.tsx'
import RecipesHeader from '../components/RecipesHeader.tsx'
import { useStore } from '../store/useStore.ts'

/** Recipes tab, Saved side (PRD section 16): Favorites pinned on top, then your drink lists. */
function Saved() {
  const favoriteCount = useStore((s) => s.favorites.length)
  const listCount = useStore((s) => s.lists.length)
  return (
    <>
      <RecipesHeader
        subtitle={`${favoriteCount} ${favoriteCount === 1 ? 'favorite' : 'favorites'} · ${listCount} ${listCount === 1 ? 'list' : 'lists'}`}
      />
      <MyLists />
    </>
  )
}

export default Saved
