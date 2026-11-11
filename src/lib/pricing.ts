import { findCity, roadDistanceKm, type City } from '../data/cities'
import { PROVIDERS } from '../data/providers'
import type { Mode, Provider, Query, Unit } from '../types'
import { addDays, parseDate, today, toISODate } from './format'

// Schüttdichte in t pro m³ – grobe Richtwerte zur Umrechnung von Volumen in Gewicht
const DENSITY: Record<string, number> = {
  Umzugsgut: 0.2,
  Möbel: 0.25,
  'Holz / Rundholz': 0.75,
  Paletten: 0.3,
  Baumaterial: 1.4,
  Maschinen: 0.8,
  Kühlware: 0.5,
  Schüttgut: 1.5,
  Sonstiges: 0.4,
}

export const MATERIALS = Object.keys(DENSITY)
export const UNIT_LABEL: Record<Unit, string> = { kg: 'kg', t: 't', m3: 'm³', pal: 'Paletten' }

export function toTons(amount: number, unit: Unit, material: string) {
  switch (unit) {
    case 'kg':
      return amount / 1000
    case 't':
      return amount
    case 'm3':
      return amount * (DENSITY[material] ?? 0.4)
    case 'pal':
      return amount * 0.45
  }
}

type Vehicle = { name: string; maxT: number; base: number; perKm: number; sundayBan: boolean }

const VEHICLES: Vehicle[] = [
  { name: 'Sprinter', maxT: 1, base: 69, perKm: 0.85, sundayBan: false },
  { name: '7,5-t-LKW', maxT: 3.5, base: 109, perKm: 1.25, sundayBan: false },
  { name: '18-t-LKW', maxT: 10, base: 159, perKm: 1.65, sundayBan: true },
  { name: 'Sattelzug 40 t', maxT: 24, base: 209, perKm: 1.95, sundayBan: true },
]

export type OfferKind = 'Komplettladung' | 'Beiladung' | 'Wagenladung' | 'Stückgut Bahn'

export type Offer = {
  id: string
  provider: Provider
  mode: Mode
  kind: OfferKind
  vehicle: string
  price: number
  pickupDate: Date
  deliveryDate: Date
  transitDays: number
  co2: number
  specialist: boolean
  express: boolean
  notes: string[]
}

export type SearchResult =
  | { ok: true; from: City; to: City; km: number; tons: number; offers: Offer[] }
  | { ok: false; error: string }

function hash(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}

function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const round = (n: number) => Math.round(n / 5) * 5

const SUNDAY_NOTE = 'Sonntagsfahrverbot für LKW über 7,5 t – Zustellung am Samstag'

function schedule(deliverBy: Date, transitDays: number, sundayBan: boolean, sundayNote = SUNDAY_NOTE) {
  const notes: string[] = []
  let delivery = deliverBy
  if (delivery.getDay() === 0 && sundayBan) {
    delivery = addDays(delivery, -1)
    notes.push(sundayNote)
  }
  let pickup = addDays(delivery, -transitDays)
  let express = false
  const now = today()
  if (pickup < now) {
    pickup = now
    express = true
    notes.push('Kurzfristig: Express-Zuschlag enthalten')
  }
  return { delivery, pickup, express, notes }
}

export function generateOffers(q: Query): SearchResult {
  const from = findCity(q.from)
  const to = findCity(q.to)
  if (!from) return { ok: false, error: `„${q.from || '–'}“ kennen wir noch nicht. Bitte eine Stadt im DACH-Raum wählen.` }
  if (!to) return { ok: false, error: `„${q.to || '–'}“ kennen wir noch nicht. Bitte eine Stadt im DACH-Raum wählen.` }
  if (!(q.amount > 0)) return { ok: false, error: 'Bitte eine Menge größer als 0 angeben.' }

  const km = Math.max(15, roadDistanceKm(from, to))
  const tons = toTons(q.amount, q.unit, q.material)
  const deliverBy = parseDate(q.date)
  const offers: Offer[] = []

  for (const p of PROVIDERS) {
    if (q.material === 'Kühlware' && !p.specialties.includes('Kühlware')) continue
    if (tons > p.maxTons) continue

    const rand = rng(hash(`${p.id}|${from.name}|${to.name}|${q.date}|${tons.toFixed(2)}`))
    const specialist = p.specialties.includes(q.material)
    const specFactor = specialist ? 0.94 : 1

    if (p.modes.includes('lkw') && q.mode !== 'bahn') {
      const trucks = Math.max(1, Math.ceil(tons / 24))
      const v = VEHICLES.find((v) => tons / trucks <= v.maxT)!
      const transit = km < 280 ? 0 : Math.ceil(km / 700)
      const s = schedule(deliverBy, transit, v.sundayBan)
      const price =
        (v.base + km * v.perKm) * trucks * p.priceFactor * specFactor * (0.93 + rand() * 0.16) * (s.express ? 1.3 : 1)
      offers.push({
        id: `${p.id}-lkw`,
        provider: p,
        mode: 'lkw',
        kind: 'Komplettladung',
        vehicle: trucks > 1 ? `${trucks}× ${v.name}` : v.name,
        price: round(price),
        pickupDate: s.pickup,
        deliveryDate: s.delivery,
        transitDays: transit,
        co2: Math.round(km * Math.max(tons, 0.5) * 0.09),
        specialist,
        express: s.express,
        notes: s.notes,
      })

      if (p.beiladung && tons <= 3) {
        const full = (VEHICLES[1].base + km * VEHICLES[1].perKm) * p.priceFactor
        const share = 0.3 + (tons / 3) * 0.35
        const bTransit = transit + 1
        const b = schedule(deliverBy, bTransit, true)
        offers.push({
          id: `${p.id}-beiladung`,
          provider: p,
          mode: 'lkw',
          kind: 'Beiladung',
          vehicle: 'Freier Platz auf bestehender Tour',
          price: round(full * share * (0.9 + rand() * 0.15) * (b.express ? 1.3 : 1)),
          pickupDate: b.pickup,
          deliveryDate: b.delivery,
          transitDays: bTransit,
          co2: Math.round(km * Math.max(tons, 0.2) * 0.05),
          specialist,
          express: b.express,
          notes: ['Fährt auf einer bestehenden Tour mit – Abholfenster ±1 Tag', ...b.notes],
        })
      }
    }

    if (p.modes.includes('bahn') && q.mode !== 'lkw' && km >= 150) {
      const wagon = tons >= 8
      const transit = Math.ceil(km / 500) + 1
      const s = schedule(deliverBy, transit, true, 'Keine Zustellung am Sonntag – Ankunft am Samstag')
      const price =
        (340 + km * 0.55 * Math.max(1, tons / 8) ** 0.85) * p.priceFactor * specFactor * (0.93 + rand() * 0.14) * (s.express ? 1.35 : 1)
      offers.push({
        id: `${p.id}-bahn`,
        provider: p,
        mode: 'bahn',
        kind: wagon ? 'Wagenladung' : 'Stückgut Bahn',
        vehicle: wagon
          ? q.material === 'Holz / Rundholz'
            ? 'Rungenwagen für Rundholz'
            : 'Güterwagen'
          : 'Container im kombinierten Verkehr',
        price: round(price),
        pickupDate: s.pickup,
        deliveryDate: s.delivery,
        transitDays: transit,
        co2: Math.round(km * Math.max(tons, 0.5) * 0.018),
        specialist,
        express: s.express,
        notes: ['Inkl. Vor- und Nachlauf per LKW', ...s.notes],
      })
    }
  }

  return { ok: true, from, to, km, tons, offers }
}

export function defaultQuery(): Query {
  return {
    from: '',
    to: '',
    date: toISODate(addDays(today(), 7)),
    material: 'Umzugsgut',
    amount: 1,
    unit: 't',
    mode: 'alle',
  }
}

export function queryToParams(q: Query) {
  return new URLSearchParams({
    from: q.from,
    to: q.to,
    date: q.date,
    material: q.material,
    amount: String(q.amount),
    unit: q.unit,
    mode: q.mode,
  }).toString()
}

export function paramsToQuery(p: URLSearchParams): Query {
  const d = defaultQuery()
  const unit = p.get('unit') as Unit | null
  const mode = p.get('mode') as Query['mode'] | null
  return {
    from: p.get('from') ?? d.from,
    to: p.get('to') ?? d.to,
    date: p.get('date') || d.date,
    material: p.get('material') || d.material,
    amount: Number(p.get('amount')) || d.amount,
    unit: unit && unit in UNIT_LABEL ? unit : d.unit,
    mode: mode === 'lkw' || mode === 'bahn' ? mode : 'alle',
  }
}

export function describeLoad(q: Query) {
  return `${q.amount.toLocaleString('de-DE')} ${UNIT_LABEL[q.unit]} ${q.material}`
}
