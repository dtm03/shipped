# shipped

**shipped** ist ein UI-/UX-Prototyp: Transportaufträge im DACH-Raum vergleichen — ähnlich wie ein Vergleichsportal (z. B. Check24), aber für Logistik: LKW, Bahn und Beiladung auf freien Kapazitäten.

> Demo ohne Backend. Alle Daten, Konten und Preise sind lokal im Browser simuliert — geeignet zum Zeigen von Produktidee, Flows und Oberfläche, nicht für echten Betrieb.

## Idee

In der Logistik fehlt oft **Preistransparenz** und ein einfacher Einstieg für kleine Sendungen (Umzugsteil, Paletten, Holz) genauso wie für größere Mengen. **shipped** bündelt auf einen Auftrag hin:

- **Vergleich** mehrerer Angebote (Preis, Laufzeit, CO₂-Hinweis, Sicherheitsbewertungen)
- **Transportarten**: LKW-Direkt, Schiene (ab größerer Strecke), Beiladung in fahrenden LKWs
- **Profil** mit gespeicherten Abholadressen, Anfragen, Chat-Simulation und Bewertungen nach Transport
- **Zwei Rollen in der Demo**: Kunde (Privat/Unternehmen) und Anbieter (Spedition/Bahn) mit Registrierung und Anbieter-Portal

Die Namen der Speditionen, Bewertungen und Preise sind **frei erfunden** und dienen nur der Veranschaulichung.

## Was die Demo zeigen soll

| Thema         | Umsetzung in der Demo                                                                          |
| ------------- | ---------------------------------------------------------------------------------------------- |
| Kernflow      | Auftrag eingeben → Ergebnisliste filtern/sortieren → Anbieter kontaktieren → Verlauf im Profil |
| Vertrauen     | Sterne-Bewertungen zu Sicherheit, Pünktlichkeit, Kommunikation; „geprüfte Anbieter“            |
| Produktdenken | Zielgruppen Privat vs. Unternehmen, Anbieter-Onboarding, Preis-Disclaimer                      |
| Design        | Ruhiges, minimalistisches UI (hell, viel Weißraum, Akzentfarbe)                                |

## Tech-Stack

- [React](https://react.dev/) 18 + [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vitejs.dev/) (Build & Dev-Server)
- [React Router](https://reactrouter.com/) (Client-Routing)
- Keine UI-Bibliothek — eigenes CSS in `src/styles.css`
- State & Persistenz: `localStorage` (`src/lib/store.ts`), Key `shipped:v2`

## Routen

| Pfad                         | Inhalt                                                      |
| ---------------------------- | ----------------------------------------------------------- |
| `/`                          | Startseite mit Suche und Beispiel-Aufträgen                 |
| `/suche?…`                   | Vergleichsergebnisse (Query-Parameter aus dem Suchformular) |
| `/anbieter`                  | Übersicht der Demo-Anbieter                                 |
| `/anbieter/:id`              | Anbieterprofil mit Bewertungen                              |
| `/profil`                    | Kundenprofil (Adressen, Anfragen, Bewertungen)              |
| `/anmelden`, `/registrieren` | Demo-Login/Registrierung (Kunde oder Unternehmen/Anbieter)  |
| `/anbieter/portal`           | Anbieter-Dashboard nach Anbieter-Login                      |

## Lokal starten

```bash
npm install
npm run dev
```

Im Browser: [http://localhost:5173](http://localhost:5173)
