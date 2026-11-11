import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ContactModal } from '../components/ContactModal'
import { FLAG, ProviderMark, Stars, Verified } from '../components/ui'
import { getProvider, PROVIDERS } from '../data/providers'
import { fmtEUR, fmtNum, parseDate } from '../lib/format'
import { providerStats } from '../lib/ratings'
import { useStore } from '../lib/store'

export function ProviderList() {
  const { reviews } = useStore()
  return (
    <div className="container page">
      <h1>Anbieter</h1>
      <p className="muted lead-sm">Speditionen, Bahnunternehmen und Beiladungs-Netzwerke im DACH-Raum.</p>
      <div className="provider-grid">
        {PROVIDERS.map((p) => {
          const s = providerStats(p, reviews)
          return (
            <Link to={`/anbieter/${p.id}`} key={p.id} className="provider-card">
              <div className="row gap">
                <ProviderMark p={p} />
                <div>
                  <strong>{p.name}</strong>
                  <div className="muted small">{p.city}, {FLAG[p.country]}</div>
                </div>
              </div>
              <div className="offer-rating">
                <Stars value={s.safety} />
                <span><strong>{fmtNum(s.safety)}</strong> Sicherheit</span>
                <span className="muted">({s.count})</span>
              </div>
              <div className="tags">
                {p.modes.map((m) => (
                  <span key={m} className={`tag ${m === 'bahn' ? 'tag-rail' : ''}`}>{m === 'bahn' ? 'Bahn' : 'LKW'}</span>
                ))}
                {p.beiladung && <span className="tag">Beiladung</span>}
                {p.verified && <Verified />}
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}

function Bar({ label, value }: { label: string; value: number }) {
  return (
    <div className="bar">
      <span>{label}</span>
      <div className="bar-track">
        <div className="bar-fill" style={{ width: `${(value / 5) * 100}%` }} />
      </div>
      <strong>{fmtNum(value)}</strong>
    </div>
  )
}

export function ProviderPage() {
  const { id = '' } = useParams()
  const { reviews } = useStore()
  const [contact, setContact] = useState(false)
  const p = getProvider(id)

  if (!p) {
    return (
      <div className="container page empty">
        <h2>Anbieter nicht gefunden</h2>
        <Link to="/anbieter" className="link">Zur Übersicht</Link>
      </div>
    )
  }

  const s = providerStats(p, reviews)

  return (
    <div className="container page">
      <Link to="/anbieter" className="link small">← Alle Anbieter</Link>
      <div className="provider-hero">
        <ProviderMark p={p} size={72} />
        <div className="grow">
          <h1>{p.name}</h1>
          <p className="muted">
            {p.city}, {FLAG[p.country]} · seit {p.founded} {p.verified && <Verified />}
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setContact(true)}>Kontakt aufnehmen</button>
      </div>

      <div className="provider-layout">
        <div>
          <p className="provider-desc">{p.description}</p>
          <dl className="facts">
            <div><dt>Transportarten</dt><dd>{p.modes.map((m) => (m === 'bahn' ? 'Bahn' : 'LKW')).join(', ')}{p.beiladung && ', Beiladung'}</dd></div>
            <div><dt>Flotte</dt><dd>{p.fleet}</dd></div>
            <div><dt>Max. Ladung</dt><dd>{p.maxTons.toLocaleString('de-DE')} t pro Auftrag</dd></div>
            <div><dt>Versicherung</dt><dd>bis {fmtEUR(p.insurance)}</dd></div>
            <div><dt>Antwortzeit</dt><dd>{p.responseTime}</dd></div>
            <div><dt>Spezialisiert auf</dt><dd>{p.specialties.join(', ')}</dd></div>
          </dl>

          <h2 className="section-title">Bewertungen</h2>
          <div className="reviews">
            {s.reviews.map((r) => (
              <article key={r.id} className="review">
                <div className="row between">
                  <strong>{r.author}</strong>
                  <span className="muted small">{parseDate(r.date).toLocaleDateString('de-DE')}</span>
                </div>
                <div className="review-scores small">
                  <span>Sicherheit <Stars value={r.safety} size={12} /></span>
                  <span>Pünktlichkeit <Stars value={r.punctuality} size={12} /></span>
                  <span>Kommunikation <Stars value={r.communication} size={12} /></span>
                </div>
                {r.text && <p>{r.text}</p>}
                <span className="muted small">{r.route}</span>
              </article>
            ))}
          </div>
        </div>

        <aside className="rating-box">
          <div className="rating-big">
            <strong>{fmtNum(s.safety)}</strong>
            <div>
              <Stars value={s.safety} size={18} />
              <div className="muted small">Transportsicherheit · {s.count} Bewertungen</div>
            </div>
          </div>
          <Bar label="Sicherheit" value={s.safety} />
          <Bar label="Pünktlichkeit" value={s.punctuality} />
          <Bar label="Kommunikation" value={s.communication} />
          <p className="muted small">Nur Kunden mit abgeschlossenem Transport über shipped können bewerten.</p>
        </aside>
      </div>

      {contact && <ContactModal provider={p} onClose={() => setContact(false)} />}
    </div>
  )
}
