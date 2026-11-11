import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ContactModal } from '../components/ContactModal'
import { OfferCard } from '../components/OfferCard'
import { SearchForm } from '../components/SearchForm'
import { fmtDayLong, fmtEUR, fmtNum, parseDate } from '../lib/format'
import { describeLoad, generateOffers, paramsToQuery, type Offer, type OfferKind } from '../lib/pricing'
import { providerStats } from '../lib/ratings'
import { useStore } from '../lib/store'

type Sort = 'preis' | 'sicherheit' | 'schnell'

export function Results() {
  const [params] = useSearchParams()
  const query = useMemo(() => paramsToQuery(params), [params])
  const result = useMemo(() => generateOffers(query), [query])
  const { reviews } = useStore()

  const [sort, setSort] = useState<Sort>('preis')
  const [kinds, setKinds] = useState<Set<OfferKind>>(new Set())
  const [minSafety, setMinSafety] = useState(0)
  const [verifiedOnly, setVerifiedOnly] = useState(false)
  const [selected, setSelected] = useState<Offer | null>(null)

  const statsById = useMemo(() => {
    if (!result.ok) return {}
    return Object.fromEntries(result.offers.map((o) => [o.provider.id, providerStats(o.provider, reviews)]))
  }, [result, reviews])

  if (!result.ok) {
    return (
      <div className="container page">
        <SearchForm initial={query} compact key={params.toString()} />
        <div className="empty">
          <h2>Das hat nicht geklappt</h2>
          <p className="muted">{result.error}</p>
        </div>
      </div>
    )
  }

  const availableKinds = [...new Set(result.offers.map((o) => o.kind))]
  const filtered = result.offers
    .filter((o) => kinds.size === 0 || kinds.has(o.kind))
    .filter((o) => statsById[o.provider.id].safety >= minSafety)
    .filter((o) => !verifiedOnly || o.provider.verified)
    .sort((a, b) => {
      if (sort === 'sicherheit') return statsById[b.provider.id].safety - statsById[a.provider.id].safety
      if (sort === 'schnell') return a.transitDays - b.transitDays || a.price - b.price
      return a.price - b.price
    })

  const cheapest = Math.min(...result.offers.map((o) => o.price))
  const safest = Math.max(...result.offers.map((o) => statsById[o.provider.id].safety))
  const greenest = Math.min(...result.offers.map((o) => o.co2))
  const badgesFor = (o: Offer) => {
    const b: string[] = []
    if (o.price === cheapest) b.push('Günstigster Preis')
    if (statsById[o.provider.id].safety === safest) b.push('Sicherster Anbieter')
    if (o.co2 === greenest && result.offers.length > 1) b.push('Wenigste CO₂')
    return b
  }

  const toggleKind = (k: OfferKind) =>
    setKinds((s) => {
      const n = new Set(s)
      n.has(k) ? n.delete(k) : n.add(k)
      return n
    })

  return (
    <div className="container page">
      <SearchForm initial={query} compact key={params.toString()} />

      <div className="results-head">
        <div>
          <h1 className="route">
            {result.from.name} <span className="muted">→</span> {result.to.name}
          </h1>
          <p className="muted">
            {describeLoad(query)}
            {query.unit !== 't' && ` (≈ ${fmtNum(result.tons, 2)} t)`} · ca. {result.km.toLocaleString('de-DE')} km · Ankunft bis{' '}
            {fmtDayLong(parseDate(query.date))}
          </p>
        </div>
        {result.offers.length > 0 && (
          <div className="summary-box">
            <span className="muted small">{result.offers.length} Angebote ab</span>
            <strong>{fmtEUR(cheapest)}</strong>
          </div>
        )}
      </div>

      <div className="results">
        <aside className="filters">
          <div className="filter-group">
            <h4>Sortieren</h4>
            {(
              [
                ['preis', 'Günstigster Preis'],
                ['sicherheit', 'Beste Sicherheit'],
                ['schnell', 'Kürzeste Laufzeit'],
              ] as const
            ).map(([k, label]) => (
              <label key={k} className="radio">
                <input type="radio" name="sort" checked={sort === k} onChange={() => setSort(k)} />
                {label}
              </label>
            ))}
          </div>
          <div className="filter-group">
            <h4>Angebotsart</h4>
            {availableKinds.map((k) => (
              <label key={k} className="radio">
                <input type="checkbox" checked={kinds.has(k)} onChange={() => toggleKind(k)} />
                {k}
                <span className="muted small">{result.offers.filter((o) => o.kind === k).length}</span>
              </label>
            ))}
          </div>
          <div className="filter-group">
            <h4>Sicherheitsbewertung</h4>
            <div className="segmented small">
              {[0, 4, 4.5].map((v) => (
                <button key={v} type="button" className={minSafety === v ? 'active' : ''} onClick={() => setMinSafety(v)}>
                  {v === 0 ? 'Alle' : `${fmtNum(v)}+`}
                </button>
              ))}
            </div>
          </div>
          <div className="filter-group">
            <label className="radio">
              <input type="checkbox" checked={verifiedOnly} onChange={(e) => setVerifiedOnly(e.target.checked)} />
              Nur geprüfte Anbieter
            </label>
          </div>
        </aside>

        <div className="offers">
          {filtered.length === 0 ? (
            <div className="empty">
              <h2>Keine passenden Angebote</h2>
              <p className="muted">
                {result.offers.length === 0
                  ? 'Für diese Menge oder dieses Material haben wir noch keinen Anbieter. Versuche es mit „Alle“ Transportarten oder einer kleineren Menge.'
                  : 'Lockere die Filter, um mehr Angebote zu sehen.'}
              </p>
            </div>
          ) : (
            filtered.map((o) => (
              <OfferCard
                key={o.id}
                offer={o}
                stats={statsById[o.provider.id]}
                badges={badgesFor(o)}
                onRequest={() => setSelected(o)}
              />
            ))
          )}
          <p className="muted small disclaimer">
            Preise sind Richtwerte auf Basis von Entfernung, Gewicht und Fahrzeugtyp. Der endgültige Preis wird mit dem Anbieter vereinbart.
          </p>
        </div>
      </div>

      {selected && (
        <ContactModal provider={selected.provider} offer={selected} query={query} onClose={() => setSelected(null)} />
      )}
    </div>
  )
}
