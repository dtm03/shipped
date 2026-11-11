Verschieden Logistikanbieter für ein und den selben Auftrag für mehr Preistransparennz

Wie ein Check24 für Transportaufträge als Privatperson für einen Umzug irgendwo noch Platz in nem LKW oder als Unternehmen auch irgendwie man kann dann eintragen ich hab 1t Holz in baumstämmen und das muss am Sonntnag in Graz oder STuttgart oder Basel oder irgendeiner STadt im Dachraum sein und dann sieht man von verschiedenen Anbietern Preisangebote und man hat dann nein Profil mit Pickup adressen und kann genaue Adressen anngeben wo man das hingeliefert haben möchte und man kann dann menge und material und datum agneben und sich dann nauc nmit den unternehmen zum beipsiel in kontakt setzen um details zu besprechen und man kann dann raten wie sicher der transport war für andere kunden mehr transparenz in der logistikbranche und geht für lkw aber auch für zug erstmal nur im dachraum eine website aber modernneres und minimalistischeres designn als check24 und es heißt shipped erstmal nur platzhalterlogo

---

## Prototyp starten

```bash
npm install
npm run dev
```

Dann http://localhost:5173 öffnen.

- `src/pages` – Startseite, Vergleich (`/suche`), Anbieter (`/anbieter`), Profil (`/profil`)
- `src/lib/pricing.ts` – Preis- und Laufzeitberechnung (Entfernung, Gewicht, Fahrzeug, Bahn, Beiladung, Sonntagsfahrverbot)
- `src/data` – Demo-Städte (DACH) und Demo-Anbieter mit Bewertungen
- `src/lib/store.ts` – Profil, Abholadressen, Anfragen und Bewertungen (aktuell im localStorage des Browsers)
