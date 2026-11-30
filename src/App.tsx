import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router'
import BottomNav from './components/BottomNav.tsx'
import BarCart from './screens/BarCart.tsx'
import Favorites from './screens/Favorites.tsx'
import Home from './screens/Home.tsx'
import ListPage from './screens/ListPage.tsx'
import MadeLog from './screens/MadeLog.tsx'
import MakeNow from './screens/MakeNow.tsx'
import Onboarding from './screens/Onboarding.tsx'
import PastBottles from './screens/PastBottles.tsx'
import RecipeBook from './screens/RecipeBook.tsx'
import RecipeDetail from './screens/RecipeDetail.tsx'
import RecipeForm from './screens/RecipeForm.tsx'
import Saved from './screens/Saved.tsx'
import Settings from './screens/Settings.tsx'
import Unlock from './screens/Unlock.tsx'
import { gateRedirect } from './logic/onboarding.ts'
import { useStore } from './store/useStore.ts'

/** The main screens with the bottom nav. First-time visitors go to the tour, then the age question. */
function MainLayout() {
  const redirect = useStore((s) => gateRedirect(s.settings))
  if (redirect) return <Navigate to={redirect} replace />
  return (
    <>
      <main>
        <Outlet />
      </main>
      <BottomNav />
    </>
  )
}

function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route path="/welcome/:step" element={<Onboarding />} />
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/cart" element={<BarCart />} />
          <Route path="/cart/past" element={<PastBottles />} />
          <Route path="/make" element={<MakeNow />} />
          <Route path="/make/:id" element={<RecipeDetail />} />
          <Route path="/made" element={<MadeLog />} />
          <Route path="/unlock" element={<Unlock />} />
          <Route path="/recipes" element={<RecipeBook />} />
          <Route path="/recipes/new" element={<RecipeForm />} />
          <Route path="/recipes/edit/:id" element={<RecipeForm />} />
          <Route path="/recipes/saved" element={<Saved />} />
          <Route path="/recipes/saved/favorites" element={<Favorites />} />
          <Route path="/recipes/lists/:id" element={<ListPage />} />
          {/* Favorites moved under Recipes → Saved in v1.5; keep old links working. */}
          <Route path="/favorites" element={<Navigate to="/recipes/saved/favorites" replace />} />
          <Route path="/recipes/favorites" element={<Navigate to="/recipes/saved/favorites" replace />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
