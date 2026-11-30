import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Footer, Header } from './components/ui'
import { Home } from './pages/Home'
import { Login, ProviderPortal, Register } from './pages/Auth'
import { Profile } from './pages/Profile'
import { ProviderList, ProviderPage } from './pages/Providers'
import { Results } from './pages/Results'
import './styles.css'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <ScrollToTop />
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/suche" element={<Results />} />
          <Route path="/anbieter/portal" element={<ProviderPortal />} />
          <Route path="/anbieter" element={<ProviderList />} />
          <Route path="/anbieter/:id" element={<ProviderPage />} />
          <Route path="/profil" element={<Profile />} />
          <Route path="/anmelden" element={<Login />} />
          <Route path="/registrieren" element={<Register />} />
          <Route path="/anbieter/registrieren" element={<Navigate to="/registrieren?konto=unternehmen" replace />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      <Footer />
    </BrowserRouter>
  </StrictMode>,
)
