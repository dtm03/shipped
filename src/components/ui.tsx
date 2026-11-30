import { useState, type MouseEvent } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { CITIES } from '../data/cities'
import { useStore } from '../lib/store'
import type { Provider } from '../types'

export function Logo() {
  return (
    <span className="logo">
      <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden>
        <rect width="32" height="32" rx="9" fill="currentColor" />
        <path d="M9 21 16 9l7 12h-4.6L16 16.8 13.6 21z" fill="var(--accent)" />
      </svg>
      <span className="logo-word">shipped</span>
    </span>
  )
}

export function Header() {
  const { requests, isLoggedIn, sessionUser } = useStore()
  const open = requests.filter((r) => r.status !== 'abgeschlossen').length
  return (
    <header className="header">
      <div className="container header-inner">
        <Link to="/" aria-label="shipped Startseite">
          <Logo />
        </Link>
        <nav className="nav">
          <NavLink to="/" end>Vergleichen</NavLink>
          <NavLink to="/anbieter">Anbieter</NavLink>
          {isLoggedIn && sessionUser?.role === 'anbieter' ? (
            <NavLink to="/anbieter/portal">Anbieter-Portal</NavLink>
          ) : (
            <NavLink to="/registrieren?konto=unternehmen">Anbieter werden</NavLink>
          )}
          {isLoggedIn ? (
            <NavLink to={sessionUser?.role === 'anbieter' ? '/anbieter/portal' : '/profil'} className="nav-profile">
              {sessionUser?.role === 'anbieter' ? 'Portal' : 'Mein Profil'}
              {sessionUser?.role === 'kunde' && open > 0 && <span className="nav-badge">{open}</span>}
            </NavLink>
          ) : (
            <>
              <NavLink to="/anmelden">Anmelden</NavLink>
              <NavLink to="/registrieren" className="nav-cta">Registrieren</NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}

export function Footer() {
  const noop = (e: MouseEvent) => e.preventDefault()
  return (
    <footer className="footer">
      <div className="container footer-line muted small">
        <span>shipped © 2026</span>
        <span className="footer-sep">·</span>
        <a href="#" onClick={noop} className="footer-link">Impressum</a>
        <span className="footer-sep">·</span>
        <a href="#" onClick={noop} className="footer-link">Datenschutz</a>
      </div>
    </footer>
  )
}

export function Stars({ value, size = 14 }: { value: number; size?: number }) {
  return (
    <span className="stars" style={{ fontSize: size }} aria-label={`${value.toFixed(1)} von 5`}>
      <span className="stars-bg">★★★★★</span>
      <span className="stars-fg" style={{ width: `${(value / 5) * 100}%` }}>★★★★★</span>
    </span>
  )
}

export function StarInput({ value, onChange, label }: { value: number; onChange: (v: number) => void; label: string }) {
  const [hover, setHover] = useState(0)
  return (
    <div className="star-input">
      <span>{label}</span>
      <div onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            type="button"
            key={n}
            className={(hover || value) >= n ? 'on' : ''}
            onMouseEnter={() => setHover(n)}
            onClick={() => onChange(n)}
            aria-label={`${n} Sterne`}
          >
            ★
          </button>
        ))}
      </div>
    </div>
  )
}

export function ProviderMark({ p, size = 44 }: { p: Provider; size?: number }) {
  return (
    <span className="pmark" style={{ background: p.color, width: size, height: size, fontSize: size * 0.36 }}>
      {p.initials}
    </span>
  )
}

export function Verified() {
  return (
    <span className="verified" title="Geprüfter Anbieter: Gewerbeschein, Versicherung und Lizenz verifiziert">
      <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden>
        <path fill="currentColor" d="M12 2 4 5v6c0 5 3.4 9.7 8 11 4.6-1.3 8-6 8-11V5l-8-3Zm-1.2 14.2-3.5-3.5 1.4-1.4 2.1 2.1 4.9-4.9 1.4 1.4-6.3 6.3Z" />
      </svg>
      Geprüft
    </span>
  )
}

export function CityDatalist() {
  return (
    <datalist id="cities">
      {CITIES.map((c) => (
        <option key={c.name} value={c.name}>{c.country}</option>
      ))}
    </datalist>
  )
}

export const FLAG: Record<string, string> = { DE: 'Deutschland', AT: 'Österreich', CH: 'Schweiz', LI: 'Liechtenstein' }
