import { Link } from 'react-router-dom'
import { SearchForm } from '../components/SearchForm'
import { PROVIDERS } from '../data/providers'
import { addDays, today, toISODate } from '../lib/format'
import { queryToParams } from '../lib/pricing'
import type { Query } from '../types'

function nextSunday() {
  const d = today()
  return toISODate(addDays(d, ((7 - d.getDay()) % 7) || 7))
}

const EXAMPLES: { label: string; q: Query }[] = [
  { label: '1 t Rundholz · Graz → Stuttgart', q: { from: 'Graz', to: 'Stuttgart', date: nextSunday(), material: 'Holz / Rundholz', amount: 1, unit: 't', mode: 'alle' } },
  { label: 'WG-Umzug 12 m³ · Berlin → München', q: { from: 'Berlin', to: 'München', date: toISODate(addDays(today(), 10)), material: 'Umzugsgut', amount: 12, unit: 'm3', mode: 'lkw' } },
  { label: '6 Paletten · Zürich → Wien', q: { from: 'Zürich', to: 'Wien', date: toISODate(addDays(today(), 5)), material: 'Paletten', amount: 6, unit: 'pal', mode: 'alle' } },
  { label: '40 t Schüttgut · Linz → Basel', q: { from: 'Linz', to: 'Basel', date: toISODate(addDays(today(), 14)), material: 'Schüttgut', amount: 40, unit: 't', mode: 'bahn' } },
]

export function Home() {
  return (
    <>
      <section className="hero">
        <div className="container">
          <p className="eyebrow">LKW · Bahn · Beiladung — in DE, AT &amp; CH</p>
          <h1>
            Transporte vergleichen.
            <br />
            <span className="hl">Einfach shipped.</span>
          </h1>
          <p className="lead">
            Sag uns, was wohin muss – wir zeigen dir Preise von Speditionen, Bahnunternehmen und freien Plätzen in LKWs, die ohnehin
            fahren. Mit echten Bewertungen zur Transportsicherheit.
          </p>
          <SearchForm />
          <div className="examples">
            <span className="muted small">Beispiele:</span>
            {EXAMPLES.map((e) => (
              <Link key={e.label} to={`/suche?${queryToParams(e.q)}`} className="chip">
                {e.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2 className="section-title">So funktioniert's</h2>
          <div className="steps">
            <div className="step">
              <span className="step-n">01</span>
              <h3>Auftrag eintragen</h3>
              <p className="muted">Start, Ziel, Datum, Material und Menge. Abholadressen speicherst du einmal im Profil.</p>
            </div>
            <div className="step">
              <span className="step-n">02</span>
              <h3>Angebote vergleichen</h3>
              <p className="muted">Preise, Laufzeiten, CO₂ und Sicherheitsbewertungen aller passenden Anbieter auf einen Blick.</p>
            </div>
            <div className="step">
              <span className="step-n">03</span>
              <h3>Direkt klären</h3>
              <p className="muted">Anbieter kontaktieren, Details besprechen, buchen – und danach die Sicherheit des Transports bewerten.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container features">
          <div className="feature">
            <h3>Preistransparenz</h3>
            <p className="muted">Ein Auftrag, viele Angebote. Keine versteckten Kosten, alle Preise inkl. MwSt.</p>
          </div>
          <div className="feature">
            <h3>Sicherheit bewertet</h3>
            <p className="muted">Kunden bewerten Ladungssicherung, Pünktlichkeit und Kommunikation – nach jedem Transport.</p>
          </div>
          <div className="feature">
            <h3>LKW &amp; Bahn</h3>
            <p className="muted">Ab 150 km auch Schienenangebote mit Vor- und Nachlauf. Meist günstiger und CO₂-ärmer.</p>
          </div>
          <div className="feature">
            <h3>Platz im LKW</h3>
            <p className="muted">Beiladungen auf Touren, die sowieso fahren. Ideal für kleine Umzüge und einzelne Paletten.</p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container audience">
          <div className="audience-card">
            <p className="eyebrow">Für Privatpersonen</p>
            <h3>Umzug, Möbelstück, Oldtimer-Teile</h3>
            <p className="muted">Finde freie Plätze in LKWs und vergleiche Umzugsunternehmen – ohne zehn Mal anzurufen.</p>
          </div>
          <div className="audience-card dark">
            <p className="eyebrow">Für Unternehmen</p>
            <h3>Holz, Baustoffe, Paletten, Maschinen</h3>
            <p className="muted">Mehrere Abholadressen, Firmenkonto, Bahn ab Wagenladung. Bis zu 1.500 t pro Auftrag.</p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="row between">
            <h2 className="section-title">Anbieter auf shipped</h2>
            <Link to="/anbieter" className="link">Alle ansehen →</Link>
          </div>
          <div className="logo-strip">
            {PROVIDERS.map((p) => (
              <Link key={p.id} to={`/anbieter/${p.id}`} className="logo-strip-item">
                <span className="dot" style={{ background: p.color }} />
                {p.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container cta">
          <div>
            <h2>Sie sind Spedition oder Bahnunternehmen?</h2>
            <p className="muted">Melden Sie freie Kapazitäten und erreichen Sie neue Kunden im gesamten DACH-Raum.</p>
          </div>
          <a href="#" className="btn btn-accent" onClick={(e) => e.preventDefault()}>Anbieter werden</a>
        </div>
      </section>
    </>
  )
}
