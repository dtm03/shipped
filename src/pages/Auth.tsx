import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { CityDatalist, Logo } from '../components/ui'
import { DemoBanner } from '../components/DemoBanner'
import { defaultAccount, emptyProviderApplication, validateEmail, validatePassword } from '../lib/auth'
import { MATERIALS } from '../lib/pricing'
import { actions, useStore } from '../lib/store'
import type { Mode, ProviderApplication } from '../types'

type RegisterKind = 'privat' | 'unternehmen'

export function Login() {
  const nav = useNavigate()
  const [params] = useSearchParams()
  const { isLoggedIn, sessionUser } = useStore()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  if (isLoggedIn && sessionUser) {
    nav(sessionUser.role === 'anbieter' ? '/anbieter/portal' : '/profil', { replace: true })
    return null
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    if (!validateEmail(email)) return setError('Bitte eine gültige E-Mail eingeben.')
    if (!validatePassword(password)) return setError('Passwort mindestens 6 Zeichen.')
    const res = actions.login(email, password)
    if (!res.ok) return setError(res.error)
    nav(params.get('next') || (res.role === 'anbieter' ? '/anbieter/portal' : '/profil'))
  }

  return (
    <div className="container page auth-page">
      <DemoBanner compact />
      <AuthCard>
        <h1>Anmelden</h1>
        <p className="muted">Gleiches Konto wie bei der Registrierung – Daten bleiben auf diesem Gerät.</p>
        <form className="card-form" onSubmit={submit}>
          <label className="field">
            <span>E-Mail</span>
            <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label className="field">
            <span>Passwort</span>
            <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>
          {error && <p className="form-error">{error}</p>}
          <button className="btn btn-primary" type="submit">Anmelden</button>
        </form>
        <p className="muted small">
          Noch kein Konto? <Link to="/registrieren" className="link">Profil erstellen</Link>
        </p>
      </AuthCard>
    </div>
  )
}

function AuthCard({ children, wide }: { children: ReactNode; wide?: boolean }) {
  return <div className={`auth-card ${wide ? 'auth-card-wide' : ''}`}>{children}</div>
}

export function Register() {
  const nav = useNavigate()
  const [params] = useSearchParams()
  const [kind, setKind] = useState<RegisterKind>('privat')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [p, setP] = useState(emptyProviderApplication())
  const [error, setError] = useState('')
  const setPField = <K extends keyof ProviderApplication>(k: K, v: ProviderApplication[K]) =>
    setP((s) => ({ ...s, [k]: v }))

  useEffect(() => {
    const k = params.get('konto')
    if (k === 'unternehmen') setKind('unternehmen')
  }, [params])

  function toggleMode(m: Mode) {
    setP((s) => ({
      ...s,
      modes: s.modes.includes(m) ? s.modes.filter((x) => x !== m) : [...s.modes, m],
    }))
  }

  function toggleSpec(spec: string) {
    setP((s) => ({
      ...s,
      specialties: s.specialties.includes(spec) ? s.specialties.filter((x) => x !== spec) : [...s.specialties, spec],
    }))
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    if (!validateEmail(email)) return setError('Bitte eine gültige E-Mail eingeben.')
    if (!validatePassword(password)) return setError('Passwort mindestens 6 Zeichen.')
    if (!name.trim()) return setError('Bitte einen Namen angeben.')

    if (kind === 'privat') {
      const res = actions.register({
        email,
        password,
        role: 'kunde',
        account: { ...defaultAccount(email, 'privat'), type: 'privat', name: name.trim(), phone: phone.trim() },
      })
      if (!res.ok) return setError(res.error)
      nav('/profil?tab=konto')
      return
    }

    if (!p.companyName.trim()) {
      setPField('companyName', name.trim())
    }
    const company = p.companyName.trim() || name.trim()
    const provider: ProviderApplication = {
      ...p,
      companyName: company,
      contactName: name.trim(),
      phone: phone.trim() || p.phone,
      status: 'entwurf',
    }
    if (!provider.city.trim()) return setError('Bitte den Firmenstandort angeben.')
    if (provider.modes.length === 0) return setError('Mindestens eine Transportart wählen.')

    const res = actions.register({
      email,
      password,
      role: 'anbieter',
      provider,
      account: {
        ...defaultAccount(email, 'unternehmen'),
        type: 'unternehmen',
        name: name.trim(),
        company,
        phone: provider.phone,
        vatId: provider.vatId,
      },
    })
    if (!res.ok) return setError(res.error)
    nav('/anbieter/portal')
  }

  const isAnbieter = kind === 'unternehmen'

  return (
    <div className={`container page ${isAnbieter ? '' : 'auth-page'}`}>
      <DemoBanner compact />
      <CityDatalist />
      <form className={`card-form ${isAnbieter ? 'auth-card-wide' : 'auth-card'}`} onSubmit={submit}>
        <h1>{isAnbieter ? 'Als Anbieter registrieren' : 'Profil erstellen'}</h1>
        <p className="muted">
          {isAnbieter
            ? 'Spedition oder Logistikunternehmen – in der Demo noch nicht automatisch in der öffentlichen Suche.'
            : 'Privatpersonen: Transporte vergleichen, anfragen und Bewertungen abgeben.'}
        </p>
        <div className="segmented">
          <button type="button" className={kind === 'privat' ? 'active' : ''} onClick={() => setKind('privat')}>
            Privat
          </button>
          <button type="button" className={kind === 'unternehmen' ? 'active' : ''} onClick={() => setKind('unternehmen')}>
            Unternehmen
          </button>
        </div>

        <label className="field">
          <span>{isAnbieter ? 'Ansprechpartner' : 'Name'}</span>
          <input value={name} onChange={(e) => setName(e.target.value)} required />
        </label>

        {isAnbieter && (
          <>
            <div className="grid-2">
              <label className="field">
                <span>Firmenname</span>
                <input value={p.companyName} onChange={(e) => setPField('companyName', e.target.value)} required placeholder="Name der Spedition" />
              </label>
              <label className="field">
                <span>Ort</span>
                <input list="cities" value={p.city} onChange={(e) => setPField('city', e.target.value)} required />
              </label>
            </div>
            <CountrySelect value={p.country} onChange={(c) => setPField('country', c)} />
            <label className="field">
              <span>Beschreibung (optional)</span>
              <textarea
                rows={2}
                value={p.description}
                onChange={(e) => setPField('description', e.target.value)}
                placeholder="Regionen, Spezialitäten"
              />
            </label>
            <p className="muted small">Leistung</p>
            <div className="chip-row">
              {(['lkw', 'bahn'] as const).map((m) => (
                <button key={m} type="button" className={`chip ${p.modes.includes(m) ? 'chip-on' : ''}`} onClick={() => toggleMode(m)}>
                  {m === 'lkw' ? 'LKW' : 'Bahn'}
                </button>
              ))}
              <button type="button" className={`chip ${p.beiladung ? 'chip-on' : ''}`} onClick={() => setPField('beiladung', !p.beiladung)}>
                Beiladung
              </button>
            </div>
            <div className="chip-row">
              {MATERIALS.slice(0, 5).map((m) => (
                <button key={m} type="button" className={`chip ${p.specialties.includes(m) ? 'chip-on' : ''}`} onClick={() => toggleSpec(m)}>
                  {m}
                </button>
              ))}
            </div>
            <label className="field">
              <span>USt-IdNr. / UID (optional)</span>
              <input value={p.vatId} onChange={(e) => setPField('vatId', e.target.value)} />
            </label>
          </>
        )}

        <label className="field">
          <span>E-Mail</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label className="field">
          <span>Telefon (optional)</span>
          <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </label>
        <label className="field">
          <span>Passwort</span>
          <input type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>

        {error && <p className="form-error">{error}</p>}
        <button className="btn btn-primary" type="submit">
          {isAnbieter ? 'Anbieter-Konto anlegen' : 'Konto anlegen'}
        </button>
        <p className="muted small">
          Bereits registriert? <Link to="/anmelden" className="link">Anmelden</Link>
        </p>
      </form>
    </div>
  )
}

function CountrySelect({ value, onChange }: { value: 'DE' | 'AT' | 'CH'; onChange: (c: 'DE' | 'AT' | 'CH') => void }) {
  return (
    <label className="field">
      <span>Land</span>
      <select value={value} onChange={(e) => onChange(e.target.value as 'DE' | 'AT' | 'CH')}>
        <option value="DE">Deutschland</option>
        <option value="AT">Österreich</option>
        <option value="CH">Schweiz</option>
      </select>
    </label>
  )
}

function ProviderEditForm({ p, onSave }: { p: ProviderApplication; onSave: (patch: Partial<ProviderApplication>) => void }) {
  const set = (patch: Partial<ProviderApplication>) => onSave(patch)
  return (
    <>
      <CityDatalist />
      <label className="field">
        <span>Firmenname</span>
        <input value={p.companyName} onChange={(e) => set({ companyName: e.target.value })} />
      </label>
      <label className="field">
        <span>Ort</span>
        <input list="cities" value={p.city} onChange={(e) => set({ city: e.target.value })} />
      </label>
      <label className="field">
        <span>Beschreibung</span>
        <textarea rows={3} value={p.description} onChange={(e) => set({ description: e.target.value })} />
      </label>
    </>
  )
}

export function ProviderPortal() {
  const { isLoggedIn, sessionUser, providerApplication } = useStore()
  const nav = useNavigate()
  const [edit, setEdit] = useState(false)

  if (!isLoggedIn || !sessionUser) {
    return (
      <div className="container page empty">
        <h2>Anbieter-Portal</h2>
        <p className="muted">Bitte zuerst anmelden oder registrieren.</p>
        <Link to="/registrieren?konto=unternehmen" className="btn btn-primary">Als Anbieter registrieren</Link>
      </div>
    )
  }

  if (sessionUser.role !== 'anbieter' || !providerApplication) {
    return (
      <div className="container page empty">
        <h2>Anbieter-Portal</h2>
        <p className="muted">Dieses Konto ist ein Privatprofil. Speditionen wählen bei der Registrierung „Unternehmen“.</p>
        <Link to="/registrieren?konto=unternehmen" className="link">Als Anbieter registrieren</Link>
      </div>
    )
  }

  const p = providerApplication
  const statusLabel = { entwurf: 'Entwurf', eingereicht: 'Eingereicht – Demo-Prüfung', geprüft: 'Freigeschaltet (Demo)' }[p.status]

  function submit() {
    actions.submitProviderApplication()
  }

  return (
    <div className="container page">
      <DemoBanner />
      <div className="provider-hero">
        <span className="pmark portal-mark">{p.companyName.slice(0, 2).toUpperCase() || 'SP'}</span>
        <div className="grow">
          <h1>{p.companyName || 'Dein Anbieterprofil'}</h1>
          <p className="muted">
            {p.city} ·{' '}
            <span
              className={`status status-${p.status === 'entwurf' ? 'angefragt' : p.status === 'eingereicht' ? 'gebucht' : 'abgeschlossen'}`}
            >
              {statusLabel}
            </span>
          </p>
        </div>
        <button
          type="button"
          className="btn"
          onClick={() => {
            actions.logout()
            nav('/')
          }}
        >
          Abmelden
        </button>
      </div>

      <div className="portal-grid">
        <section className="card-form">
          <div className="row between">
            <h2>Dein öffentliches Profil</h2>
            <button type="button" className="link small" onClick={() => setEdit(!edit)}>
              {edit ? 'Fertig' : 'Bearbeiten'}
            </button>
          </div>
          {edit ? (
            <ProviderEditForm p={p} onSave={(patch) => actions.updateProvider(patch)} />
          ) : (
            <p>{p.description || 'Noch keine Beschreibung.'}</p>
          )}
          <p className="muted small">Vorschau – in der Demo noch nicht in der öffentlichen Suche.</p>
          <dl className="facts facts-compact">
            <div>
              <dt>Transport</dt>
              <dd>
                {p.modes.map((m) => (m === 'bahn' ? 'Bahn' : 'LKW')).join(', ')}
                {p.beiladung ? ', Beiladung' : ''}
              </dd>
            </div>
            <div>
              <dt>Max. Ladung</dt>
              <dd>{p.maxTons} t</dd>
            </div>
            <div>
              <dt>Schwerpunkte</dt>
              <dd>{p.specialties.join(', ')}</dd>
            </div>
          </dl>
        </section>

        <section className="card-form">
          <h2>Nächste Schritte (Produkt)</h2>
          <ul className="portal-steps muted">
            <li>Freie Kapazitäten und Festpreise eintragen</li>
            <li>Anfragen von shipped-Kunden beantworten</li>
            <li>Bewertungen sammeln – wie bei den Demo-Anbietern</li>
          </ul>
          {p.status === 'entwurf' ? (
            <button className="btn btn-primary" type="button" onClick={submit}>
              Profil zur Prüfung einreichen (Demo)
            </button>
          ) : (
            <p className="note small">
              Eingereicht am {p.submittedAt ? new Date(p.submittedAt).toLocaleString('de-DE') : '–'}. Mit Backend würde hier eine
              Admin-Freigabe oder Verifizierung laufen.
            </p>
          )}
        </section>
      </div>

      <section className="card-form portal-compare">
        <Logo />
        <p className="muted small">
          <strong>Demo:</strong> Konten nur lokal im Browser. Hosting auf Vercel bleibt kostenlos; echte Anbieter bräuchten später ein
          Backend.
        </p>
      </section>
    </div>
  )
}