import { Link } from 'react-router-dom'
import { fmtDay, fmtEUR, fmtNum } from '../lib/format'
import type { Offer } from '../lib/pricing'
import type { ProviderStats } from '../lib/ratings'
import { ProviderMark, Stars, Verified } from './ui'

type Props = {
  offer: Offer
  stats: ProviderStats
  badges: string[]
  onRequest: () => void
}

export function OfferCard({ offer, stats, badges, onRequest }: Props) {
  const p = offer.provider
  return (
    <article className="offer">
      <div className="offer-provider">
        <ProviderMark p={p} />
        <div>
          <Link to={`/anbieter/${p.id}`} className="offer-name">{p.name}</Link>
          <div className="offer-rating">
            <Stars value={stats.safety} />
            <span>
              <strong>{fmtNum(stats.safety)}</strong> Sicherheit
            </span>
            <span className="muted">({stats.count})</span>
          </div>
          <div className="offer-meta muted small">
            {p.city} · {p.verified ? <Verified /> : 'Nicht verifiziert'}
          </div>
        </div>
      </div>

      <div className="offer-details">
        <div className="tags">
          {badges.map((b) => (
            <span key={b} className="tag tag-accent">{b}</span>
          ))}
          <span className={`tag ${offer.mode === 'bahn' ? 'tag-rail' : ''}`}>{offer.mode === 'bahn' ? 'Bahn' : 'LKW'}</span>
          <span className="tag">{offer.kind}</span>
          {offer.specialist && <span className="tag">Spezialisiert</span>}
        </div>
        <div className="timeline">
          <div>
            <span className="muted small">Abholung</span>
            <strong>{fmtDay(offer.pickupDate)}</strong>
          </div>
          <div className="timeline-line">
            <span>{offer.transitDays === 0 ? 'Same Day' : `${offer.transitDays} ${offer.transitDays === 1 ? 'Tag' : 'Tage'}`}</span>
          </div>
          <div>
            <span className="muted small">Zustellung</span>
            <strong>{fmtDay(offer.deliveryDate)}</strong>
          </div>
        </div>
        <ul className="offer-facts small muted">
          <li>{offer.vehicle}</li>
          <li>Versichert bis {fmtEUR(p.insurance)}</li>
          <li>≈ {offer.co2.toLocaleString('de-DE')} kg CO₂</li>
        </ul>
        {offer.notes.map((n) => (
          <p key={n} className="note small">{n}</p>
        ))}
      </div>

      <div className="offer-price">
        <div className="price">{fmtEUR(offer.price)}</div>
        <div className="muted small">inkl. MwSt.</div>
        <button className="btn btn-primary" onClick={onRequest}>Anfragen</button>
        <Link to={`/anbieter/${p.id}`} className="link small">Profil &amp; Bewertungen</Link>
      </div>
    </article>
  )
}
