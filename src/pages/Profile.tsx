import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CityDatalist, ProviderMark, StarInput } from '../components/ui'
import { getProvider } from '../data/providers'
import { fmtDateTime, fmtEUR, toISODate, today } from '../lib/format'
import { DemoBanner } from '../components/DemoBanner'
import { displayName } from '../lib/auth'
import { actions, useStore } from '../lib/store'
import type { TransportRequest } from '../types'

const TABS = [
  ['anfragen', 'Anfragen'],
  ['adressen', 'Abholadressen'],
  ['konto', 'Konto'],
] as const

const STATUS_LABEL: Record<TransportRequest['status'], string> = {
  angefragt: 'Angefragt',
  gebucht: 'Gebucht',
  abgeschlossen: 'Abgeschlossen',
}

export function Profile() {
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') ?? 'anfragen'
  const { account, isLoggedIn, sessionUser } = useStore()

  if (!isLoggedIn) {
    return (
      <div className="container page">
        <DemoBanner />
        <div className="empty">
          <h2>Profil &amp; Anfragen</h2>
          <p className="muted">
            Du kannst die Suche auch ohne Konto nutzen. Für gespeicherte Adressen, Anfragen-Chat und Bewertungen legst du ein
            kostenloses Demo-Profil an – alles bleibt nur in diesem Browser.
          </p>
          <AuthLinks>
            <Link to="/registrieren" className="btn btn-primary">Profil erstellen</Link>
            <Link to="/anmelden" className="btn">Anmelden</Link>
          </AuthLinks>
        </div>
      </div>
    )
  }

  if (sessionUser?.role === 'anbieter') {
    return (
      <div className="container page empty">
        <h2>Kundenprofil</h2>
        <p className="muted">Du bist als Anbieter angemeldet.</p>
        <Link to="/anbieter/portal" className="btn btn-primary">Zum Anbieter-Portal</Link>
      </div>
    )
  }

  const title = sessionUser ? displayName(sessionUser) : account.name || 'Mein Profil'

  return (
    <div className="container page">
      <DemoBanner compact />
      <div className="profile-head">
        <div className="avatar">{title.slice(0, 1).toUpperCase()}</div>
        <div>
          <h1>{title}</h1>
          <p className="muted">
            {account.type === 'unternehmen' ? 'Unternehmenskonto' : 'Privatkonto'}
            {' · '}
            <button type="button" className="link small" onClick={() => actions.logout()}>Abmelden</button>
          </p>
        </div>
      </div>
      <div className="tabs">
        {TABS.map(([k, label]) => (
          <button key={k} className={tab === k ? 'active' : ''} onClick={() => setParams({ tab: k })}>
            {label}
          </button>
        ))}
      </div>
      {tab === 'anfragen' && <Requests />}
      {tab === 'adressen' && <Addresses />}
      {tab === 'konto' && <AccountForm />}
    </div>
  )
}

function Requests() {
  const { requests } = useStore()
  if (requests.length === 0) {
    return (
      <div className="empty">
        <h2>Noch keine Anfragen</h2>
        <p className="muted">Vergleiche Angebote und frage direkt beim Anbieter an.</p>
        <Link to="/" className="btn btn-primary">Transport vergleichen</Link>
      </div>
    )
  }
  return (
    <div className="requests">
      {requests.map((r) => (
        <RequestCard key={r.id} r={r} />
      ))}
    </div>
  )
}

function RequestCard({ r }: { r: TransportRequest }) {
  const p = getProvider(r.providerId)
  const { account } = useStore()
  const [open, setOpen] = useState(r.status !== 'abgeschlossen' || !r.rated)
  const [text, setText] = useState('')
  const [rating, setRating] = useState({ safety: 0, punctuality: 0, communication: 0 })
  const [reviewText, setReviewText] = useState('')
  if (!p) return null

  const lastProvider = [...r.messages].reverse().find((m) => m.from === 'provider')
  const waiting = r.messages[r.messages.length - 1]?.from === 'user'

  function send(e: FormEvent) {
    e.preventDefault()
    if (!text.trim()) return
    actions.sendMessage(r.id, text.trim())
    setText('')
  }

  function submitReview(e: FormEvent) {
    e.preventDefault()
    actions.addReview(r.id, {
      providerId: r.providerId,
      author: account.type === 'unternehmen' && account.company ? account.company : account.name || 'Anonym',
      date: toISODate(today()),
      route: `${r.pickup.city} → ${r.delivery.city}`,
      text: reviewText.trim(),
      ...rating,
    })
  }

  return (
    <article className="request">
      <button className="request-head" onClick={() => setOpen(!open)}>
        <ProviderMark p={p} size={40} />
        <div className="grow">
          <strong>{p.name}</strong>
          <div className="muted small">
            {r.pickup.city} → {r.delivery.city} · {r.summary}
          </div>
        </div>
        {r.price && <strong>{fmtEUR(r.price)}</strong>}
        <span className={`status status-${r.status}`}>{STATUS_LABEL[r.status]}</span>
      </button>

      {open && (
        <div className="request-body">
          <div className="request-info">
            <div>
              <span className="muted small">Abholung</span>
              <p>{r.pickup.street}<br />{r.pickup.zip} {r.pickup.city}</p>
            </div>
            <div>
              <span className="muted small">Lieferung</span>
              <p>{r.delivery.street}<br />{r.delivery.zip} {r.delivery.city}</p>
            </div>
            {r.offerLabel && (
              <div>
                <span className="muted small">Angebot</span>
                <p>{r.offerLabel}</p>
              </div>
            )}
          </div>

          <div className="thread">
            {r.messages.map((m, i) => (
              <div key={i} className={`msg msg-${m.from}`}>
                <p>{m.text}</p>
                <span className="small">{m.from === 'provider' ? p.name : 'Du'} · {fmtDateTime(m.at)}</span>
              </div>
            ))}
            {waiting && <div className="typing muted small">{p.name} schreibt …</div>}
          </div>

          {r.status !== 'abgeschlossen' && (
            <form className="reply" onSubmit={send}>
              <input placeholder="Nachricht schreiben …" value={text} onChange={(e) => setText(e.target.value)} />
              <button className="btn" type="submit">Senden</button>
            </form>
          )}

          <div className="request-actions">
            {r.status === 'angefragt' && (
              <button className="btn btn-primary" disabled={!lastProvider} onClick={() => actions.setStatus(r.id, 'gebucht')}>
                Verbindlich buchen
              </button>
            )}
            {r.status === 'gebucht' && (
              <button className="btn btn-primary" onClick={() => actions.setStatus(r.id, 'abgeschlossen')}>
                Transport erhalten
              </button>
            )}
            {r.status === 'angefragt' && !lastProvider && <span className="muted small">Buchen ist möglich, sobald der Anbieter geantwortet hat.</span>}
          </div>

          {r.status === 'abgeschlossen' && !r.rated && (
            <form className="rate" onSubmit={submitReview}>
              <h3>Wie sicher war dein Transport?</h3>
              <p className="muted small">Deine Bewertung hilft anderen Kunden und sorgt für mehr Transparenz in der Logistik.</p>
              <StarInput label="Sicherheit (Ware unbeschädigt, gut gesichert)" value={rating.safety} onChange={(v) => setRating({ ...rating, safety: v })} />
              <StarInput label="Pünktlichkeit" value={rating.punctuality} onChange={(v) => setRating({ ...rating, punctuality: v })} />
              <StarInput label="Kommunikation" value={rating.communication} onChange={(v) => setRating({ ...rating, communication: v })} />
              <textarea rows={3} placeholder="Was lief gut, was nicht? (optional)" value={reviewText} onChange={(e) => setReviewText(e.target.value)} />
              <button className="btn btn-primary" type="submit" disabled={!rating.safety || !rating.punctuality || !rating.communication}>
                Bewertung abgeben
              </button>
            </form>
          )}
          {r.rated && <p className="muted small">Danke für deine Bewertung! <Link to={`/anbieter/${p.id}`} className="link">Ansehen</Link></p>}
        </div>
      )}
    </article>
  )
}

function Addresses() {
  const { addresses } = useStore()
  const empty = { label: '', street: '', zip: '', city: '' }
  const [form, setForm] = useState(empty)

  function submit(e: FormEvent) {
    e.preventDefault()
    actions.addAddress(form)
    setForm(empty)
  }

  return (
    <div className="addresses">
      <div className="address-list">
        {addresses.length === 0 && <p className="muted">Noch keine Abholadressen gespeichert.</p>}
        {addresses.map((a) => (
          <div key={a.id} className="address-card">
            <div>
              <strong>{a.label}</strong>
              <p className="muted small">{a.street}<br />{a.zip} {a.city}</p>
            </div>
            <button className="link small danger" onClick={() => actions.removeAddress(a.id)}>Entfernen</button>
          </div>
        ))}
      </div>
      <form className="card-form" onSubmit={submit}>
        <CityDatalist />
        <h3>Neue Abholadresse</h3>
        <label className="field">
          <span>Bezeichnung</span>
          <input placeholder="z. B. Sägewerk, Lager Nord, Zuhause" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} required />
        </label>
        <label className="field">
          <span>Straße &amp; Hausnummer</span>
          <input value={form.street} onChange={(e) => setForm({ ...form, street: e.target.value })} required />
        </label>
        <div className="grid-2 zip-city">
          <label className="field">
            <span>PLZ</span>
            <input value={form.zip} onChange={(e) => setForm({ ...form, zip: e.target.value })} required />
          </label>
          <label className="field">
            <span>Ort</span>
            <input list="cities" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} required />
          </label>
        </div>
        <button className="btn btn-primary" type="submit">Speichern</button>
      </form>
    </div>
  )
}

function AuthLinks({ children }: { children: ReactNode }) {
  return <div className="row gap" style={{ justifyContent: 'center' }}>{children}</div>
}

function AccountForm() {
  const { account } = useStore()
  const u = actions.updateAccount
  return (
    <form className="card-form account-form" onSubmit={(e) => e.preventDefault()}>
      <div className="segmented">
        <button type="button" className={account.type === 'privat' ? 'active' : ''} onClick={() => u({ type: 'privat' })}>Privatperson</button>
        <button type="button" className={account.type === 'unternehmen' ? 'active' : ''} onClick={() => u({ type: 'unternehmen' })}>Unternehmen</button>
      </div>
      {account.type === 'unternehmen' && (
        <div className="grid-2">
          <label className="field">
            <span>Firmenname</span>
            <input value={account.company} onChange={(e) => u({ company: e.target.value })} />
          </label>
          <label className="field">
            <span>USt-IdNr. / UID</span>
            <input placeholder="z. B. ATU12345678" value={account.vatId} onChange={(e) => u({ vatId: e.target.value })} />
          </label>
        </div>
      )}
      <label className="field">
        <span>{account.type === 'unternehmen' ? 'Ansprechpartner' : 'Name'}</span>
        <input value={account.name} onChange={(e) => u({ name: e.target.value })} />
      </label>
      <div className="grid-2">
        <label className="field">
          <span>E-Mail</span>
          <input type="email" value={account.email} onChange={(e) => u({ email: e.target.value })} />
        </label>
        <label className="field">
          <span>Telefon</span>
          <input type="tel" value={account.phone} onChange={(e) => u({ phone: e.target.value })} />
        </label>
      </div>
      <p className="muted small">Änderungen werden automatisch gespeichert.</p>
    </form>
  )
}
