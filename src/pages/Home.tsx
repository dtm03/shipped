import { Link } from "react-router-dom";
import { SearchForm } from "../components/SearchForm";
import { addDays, today, toISODate } from "../lib/format";
import { queryToParams } from "../lib/pricing";
import type { Query } from "../types";

function nextSunday() {
  const d = today();
  return toISODate(addDays(d, (7 - d.getDay()) % 7 || 7));
}

const EXAMPLES: { label: string; q: Query }[] = [
  {
    label: "1 t Rundholz · Graz → Stuttgart",
    q: {
      from: "Graz",
      to: "Stuttgart",
      date: nextSunday(),
      material: "Holz / Rundholz",
      amount: 1,
      unit: "t",
      mode: "alle",
    },
  },
  {
    label: "WG-Umzug 12 m³ · Berlin → München",
    q: {
      from: "Berlin",
      to: "München",
      date: toISODate(addDays(today(), 10)),
      material: "Umzugsgut",
      amount: 12,
      unit: "m3",
      mode: "lkw",
    },
  },
  {
    label: "6 Paletten · Zürich → Wien",
    q: {
      from: "Zürich",
      to: "Wien",
      date: toISODate(addDays(today(), 5)),
      material: "Paletten",
      amount: 6,
      unit: "pal",
      mode: "alle",
    },
  },
  {
    label: "40 t Schüttgut · Linz → Basel",
    q: {
      from: "Linz",
      to: "Basel",
      date: toISODate(addDays(today(), 14)),
      material: "Schüttgut",
      amount: 40,
      unit: "t",
      mode: "bahn",
    },
  },
];

export function Home() {
  return (
    <div className="home">
      <section className="hero">
        <div className="container">
          <p className="eyebrow">LKW · Bahn · Beiladung — in DE, AT &amp; CH</p>
          <h1>
            Effizient und transparent.
            <br />
            <span className="hl">Einfach shipped.</span>
          </h1>
          <p className="lead">
            Sag uns, was wohin muss – wir zeigen dir Preise von Speditionen,
            Bahnunternehmen und freien Plätzen in LKWs, die ohnehin fahren. Mit
            echten Bewertungen zur Transportsicherheit.
          </p>
          <SearchForm />
          <div className="examples">
            <span className="muted small">Beispiele:</span>
            {EXAMPLES.map((e) => (
              <Link
                key={e.label}
                to={`/suche?${queryToParams(e.q)}`}
                className="chip"
              >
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
              <p className="muted">
                Start, Ziel, Datum, Material und Menge. Abholadressen speicherst
                du einmal im Profil.
              </p>
            </div>
            <div className="step">
              <span className="step-n">02</span>
              <h3>Angebote vergleichen</h3>
              <p className="muted">
                Preise, Laufzeiten, CO₂ und Sicherheitsbewertungen aller
                passenden Anbieter auf einen Blick.
              </p>
            </div>
            <div className="step">
              <span className="step-n">03</span>
              <h3>Direkt klären</h3>
              <p className="muted">
                Anbieter kontaktieren, Details besprechen, buchen – und danach
                die Sicherheit des Transports bewerten.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container audience">
          <div className="audience-card">
            <p className="eyebrow">Für Privatpersonen</p>
            <h3>Alles, was du transportieren musst</h3>
            <p className="muted">
              Finde freie Plätze in LKWs und vergleiche Transportkosten direkt
              auf einen Blick.
            </p>
          </div>
          <div className="audience-card dark">
            <p className="eyebrow">Für Unternehmen</p>
            <h3>Holz, Baustoffe, Paletten, Maschinen</h3>
            <p className="muted">
              Mehrere Abholadressen, Firmenkonto, bis zu 1.500 t pro Auftrag.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
